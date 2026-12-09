package main

import (
	"errors"
	"log"
	"net/http"
	"os"
	"time"

	"goconnector/backend"
)

func main() {
	port := os.Getenv("GO_CONNECTOR_PORT")
	if port == "" {
		port = "8080"
	}
	addr := ":" + port
	if customAddr := os.Getenv("GO_CONNECTOR_ADDR"); customAddr != "" {
		addr = customAddr
	}

	server := &http.Server{
		Addr:              addr,
		Handler:           backend.NewHandler("frontend", "downloads"),
		ReadHeaderTimeout: 5 * time.Second,
		IdleTimeout:       90 * time.Second,
		MaxHeaderBytes:    1 << 20,
	}

	log.Printf("GoConnector shared server is running at http://localhost%s", addr)
	log.Printf("Other devices can open http://<THIS-LAPTOP-IP>%s in a browser", addr)
	log.Printf("Shared files are stored in the downloads folder")

	if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		log.Fatal(err)
	}
}
