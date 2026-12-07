package backend

import (
	"mime"
	"net/http"
	"os"
	"path/filepath"
)

func (s *Server) handleDownload(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", http.MethodGet)
		writeError(w, http.StatusMethodNotAllowed, "متد درخواست مجاز نیست.")
		return
	}
	id := r.URL.Query().Get("id")
	if id == "" {
		writeError(w, http.StatusBadRequest, "شناسه فایل ارسال نشده است.")
		return
	}
	item, ok := s.getFile(id)
	if !ok {
		http.NotFound(w, r)
		return
	}
	if item.Storage == "" || filepath.Base(item.Storage) != item.Storage {
		http.NotFound(w, r)
		return
	}
	file, err := os.Open(filepath.Join(s.downloadDir, item.Storage))
	if err != nil {
		http.NotFound(w, r)
		return
	}
	defer file.Close()
	info, err := file.Stat()
	if err != nil || !info.Mode().IsRegular() {
		http.NotFound(w, r)
		return
	}
	contentType := mime.TypeByExtension(filepath.Ext(item.Name))
	if contentType == "" {
		contentType = "application/octet-stream"
	}
	w.Header().Set("Content-Type", contentType)
	w.Header().Set("Content-Disposition", mime.FormatMediaType("attachment", map[string]string{"filename": item.Name}))
	w.Header().Set("X-Content-Type-Options", "nosniff")
	http.ServeContent(w, r, item.Name, info.ModTime(), file)
}
