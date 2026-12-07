package backend

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"time"
)

const (
	maxUpload       = int64(4 << 30)
	presenceTimeout = 35 * time.Second
	indexFileName   = ".goconnector-index.json"
)

type FileRecord struct {
	ID         string    `json:"id"`
	Name       string    `json:"name"`
	Size       int64     `json:"size"`
	Sender     string    `json:"sender"`
	SenderID   string    `json:"senderId"`
	UploadedAt time.Time `json:"uploadedAt"`
	Storage    string    `json:"-"`
}

type ClientRecord struct {
	ID       string    `json:"id"`
	Name     string    `json:"name"`
	IP       string    `json:"ip"`
	LastSeen time.Time `json:"lastSeen"`
}

type Server struct {
	downloadDir string
	mu          sync.RWMutex
	files       map[string]FileRecord
	clients     map[string]ClientRecord
}

func NewHandler(frontendDir, downloadDir string) http.Handler {
	if err := os.MkdirAll(downloadDir, 0755); err != nil {
		panic(err)
	}
	s := &Server{
		downloadDir: downloadDir,
		files:       make(map[string]FileRecord),
		clients:     make(map[string]ClientRecord),
	}
	s.loadIndex()

	mux := http.NewServeMux()
	mux.HandleFunc("/api/health", s.handleHealth)
	mux.HandleFunc("/api/send", s.handleSend)
	mux.HandleFunc("/api/files", s.handleFiles)
	mux.HandleFunc("/api/download", s.handleDownload)
	mux.HandleFunc("/api/presence", s.handlePresence)
	mux.Handle("/", http.FileServer(http.Dir(frontendDir)))
	return securityHeaders(mux)
}

func (s *Server) handleHealth(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", http.MethodGet)
		writeError(w, http.StatusMethodNotAllowed, "متد درخواست مجاز نیست.")
		return
	}
	name, _ := os.Hostname()
	writeJSON(w, http.StatusOK, map[string]interface{}{
		"ok": true, "name": name, "version": "0.2.0", "mode": "shared-server",
	})
}

func (s *Server) handleFiles(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", http.MethodGet)
		writeError(w, http.StatusMethodNotAllowed, "متد درخواست مجاز نیست.")
		return
	}
	s.mu.RLock()
	items := make([]FileRecord, 0, len(s.files))
	for _, item := range s.files {
		items = append(items, item)
	}
	s.mu.RUnlock()
	sort.Slice(items, func(i, j int) bool { return items[i].UploadedAt.After(items[j].UploadedAt) })
	writeJSON(w, http.StatusOK, map[string]interface{}{"ok": true, "files": items})
}

func (s *Server) handlePresence(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodPost:
		var input struct {
			ID   string `json:"id"`
			Name string `json:"name"`
		}
		r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
			writeError(w, http.StatusBadRequest, "اطلاعات دستگاه معتبر نیست.")
			return
		}
		input.ID = cleanClientID(input.ID)
		if input.ID == "" {
			writeError(w, http.StatusBadRequest, "شناسه دستگاه معتبر نیست.")
			return
		}
		name := strings.TrimSpace(input.Name)
		if name == "" {
			name = "دستگاه کاربر"
		}
		if len(name) > 48 {
			name = name[:48]
		}
		client := ClientRecord{ID: input.ID, Name: name, IP: remoteIP(r), LastSeen: time.Now().UTC()}
		s.mu.Lock()
		s.clients[input.ID] = client
		s.mu.Unlock()
		writeJSON(w, http.StatusOK, map[string]interface{}{"ok": true})
	case http.MethodGet:
		now := time.Now()
		s.mu.Lock()
		clients := make([]ClientRecord, 0, len(s.clients))
		for id, client := range s.clients {
			if now.Sub(client.LastSeen) > presenceTimeout {
				delete(s.clients, id)
				continue
			}
			clients = append(clients, client)
		}
		s.mu.Unlock()
		sort.Slice(clients, func(i, j int) bool { return clients[i].LastSeen.After(clients[j].LastSeen) })
		writeJSON(w, http.StatusOK, map[string]interface{}{"ok": true, "clients": clients})
	default:
		w.Header().Set("Allow", "GET, POST")
		writeError(w, http.StatusMethodNotAllowed, "متد درخواست مجاز نیست.")
	}
}

func (s *Server) getFile(id string) (FileRecord, bool) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	item, ok := s.files[id]
	return item, ok
}

func (s *Server) loadIndex() {
	data, err := os.ReadFile(filepath.Join(s.downloadDir, indexFileName))
	if err != nil {
		return
	}
	var items []FileRecord
	if json.Unmarshal(data, &items) != nil {
		return
	}
	for _, item := range items {
		if item.ID == "" || item.Storage == "" || filepath.Base(item.Storage) != item.Storage {
			continue
		}
		if info, err := os.Stat(filepath.Join(s.downloadDir, item.Storage)); err == nil && info.Mode().IsRegular() {
			item.Size = info.Size()
			s.files[item.ID] = item
		}
	}
}

func (s *Server) persistIndexLocked() error {
	items := make([]FileRecord, 0, len(s.files))
	for _, item := range s.files {
		items = append(items, item)
	}
	data, err := json.MarshalIndent(items, "", "  ")
	if err != nil {
		return err
	}
	// WriteFile truncates the previous index, which also works on Windows.
	return os.WriteFile(filepath.Join(s.downloadDir, indexFileName), data, 0600)
}

func (s *Server) addFiles(items []FileRecord) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, item := range items {
		s.files[item.ID] = item
	}
	return s.persistIndexLocked()
}

func securityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Referrer-Policy", "no-referrer")
		w.Header().Set("X-Frame-Options", "DENY")
		if strings.HasPrefix(r.URL.Path, "/api/") {
			w.Header().Set("Cache-Control", "no-store")
		}
		next.ServeHTTP(w, r)
	})
}

func writeJSON(w http.ResponseWriter, status int, value interface{}) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(value)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]interface{}{"ok": false, "error": message})
}

func cleanClientID(value string) string {
	value = strings.TrimSpace(value)
	if len(value) < 8 || len(value) > 80 {
		return ""
	}
	for _, r := range value {
		if !(r == '-' || r == '_' || r >= 'a' && r <= 'z' || r >= 'A' && r <= 'Z' || r >= '0' && r <= '9') {
			return ""
		}
	}
	return value
}

func remoteIP(r *http.Request) string {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err == nil {
		return host
	}
	return r.RemoteAddr
}

func newID() (string, error) {
	bytes := make([]byte, 16)
	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}
	return hex.EncodeToString(bytes), nil
}
