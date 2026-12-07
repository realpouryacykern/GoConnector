package backend

import (
	"io"
	"net/http"
	"os"
	"strings"
	"time"
)

func (s *Server) handleSend(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		w.Header().Set("Allow", http.MethodPost)
		writeError(w, http.StatusMethodNotAllowed, "متد درخواست مجاز نیست.")
		return
	}
	r.Body = http.MaxBytesReader(w, r.Body, maxUpload)
	if err := r.ParseMultipartForm(32 << 20); err != nil {
		writeError(w, http.StatusBadRequest, "فایل‌ها قابل خواندن نیستند یا حجم درخواست بیش از حد مجاز است.")
		return
	}
	if r.MultipartForm != nil {
		defer r.MultipartForm.RemoveAll()
	}
	headers := r.MultipartForm.File["files"]
	if len(headers) == 0 {
		writeError(w, http.StatusBadRequest, "هیچ فایلی انتخاب نشده است.")
		return
	}

	senderID := cleanClientID(r.FormValue("senderId"))
	if senderID == "" {
		writeError(w, http.StatusBadRequest, "شناسه مرورگر معتبر نیست. صفحه را تازه‌سازی کن.")
		return
	}
	sender := strings.TrimSpace(r.FormValue("sender"))
	if sender == "" {
		sender = "کاربر"
	}
	if len(sender) > 48 {
		sender = sender[:48]
	}

	saved := make([]FileRecord, 0, len(headers))
	for _, header := range headers {
		source, err := header.Open()
		if err != nil {
			removeSavedFiles(s.downloadDir, saved)
			writeError(w, http.StatusBadRequest, "یکی از فایل‌ها قابل خواندن نیست.")
			return
		}
		file, storageName, err := createUniqueFile(s.downloadDir, safeFilename(header.Filename))
		if err != nil {
			_ = source.Close()
			removeSavedFiles(s.downloadDir, saved)
			writeError(w, http.StatusInternalServerError, "ساخت فایل مقصد ناموفق بود.")
			return
		}
		size, copyErr := io.Copy(file, source)
		closeSourceErr := source.Close()
		closeFileErr := file.Close()
		if copyErr != nil || closeSourceErr != nil || closeFileErr != nil {
			_ = os.Remove(file.Name())
			removeSavedFiles(s.downloadDir, saved)
			writeError(w, http.StatusInternalServerError, "ذخیره یکی از فایل‌ها ناموفق بود.")
			return
		}
		id, err := newID()
		if err != nil {
			_ = os.Remove(file.Name())
			removeSavedFiles(s.downloadDir, saved)
			writeError(w, http.StatusInternalServerError, "ساخت شناسه فایل ناموفق بود.")
			return
		}
		saved = append(saved, FileRecord{
			ID: id, Name: safeFilename(header.Filename), Size: size,
			Sender: sender, SenderID: senderID,
			UploadedAt: time.Now().UTC(), Storage: storageName,
		})
	}

	if err := s.addFiles(saved); err != nil {
		removeSavedFiles(s.downloadDir, saved)
		writeError(w, http.StatusInternalServerError, "ثبت فهرست فایل‌ها ناموفق بود.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]interface{}{
		"ok": true, "count": len(saved), "files": saved,
		"message": "فایل‌ها در فضای مشترک GoConnector قرار گرفتند.",
	})
}

func removeSavedFiles(dir string, items []FileRecord) {
	for _, item := range items {
		_ = os.Remove(dir + string(os.PathSeparator) + item.Storage)
	}
}
