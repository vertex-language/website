package main

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestSEOHeadInjectionAnd404(t *testing.T) {
	dir := t.TempDir()
	indexHTML := `<!doctype html><html><head><!--seo:start--><title>Default</title><!--seo:end--></head><body><div id="root"></div></body></html>`
	metaJSON := `{
  "site": "https://vertexlang.org",
  "siteName": "Vertex",
  "version": "v0.2.0",
  "ogImage": "https://vertexlang.org/og-image.png",
  "routes": {
    "/": {
      "title": "Vertex — Home",
      "description": "Fast native language.",
      "type": "website",
      "breadcrumbs": [{"name": "Home", "path": "/"}]
    },
    "/docs/gpu": {
      "title": "Run code on the GPU | Vertex Docs",
      "description": "Write GPU kernels in Vertex.",
      "type": "article",
      "breadcrumbs": [
        {"name": "Home", "path": "/"},
        {"name": "Docs", "path": "/docs"},
        {"name": "Run code on the GPU", "path": "/docs/gpu"}
      ]
    }
  }
}`
	if err := os.WriteFile(filepath.Join(dir, "index.html"), []byte(indexHTML), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "meta.json"), []byte(metaJSON), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "robots.txt"), []byte("User-agent: *\nAllow: /\n"), 0o644); err != nil {
		t.Fatal(err)
	}

	seo, err := loadSEORenderer(dir, "")
	if err != nil {
		t.Fatal(err)
	}
	h := spa(dir, seo)

	// 1. Home route
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("GET / status = %d, want 200", rec.Code)
	}
	body := rec.Body.String()
	for _, want := range []string{
		"<title>Vertex — Home</title>",
		`rel="canonical" href="https://vertexlang.org/"`,
		`property="og:image" content="https://vertexlang.org/og-image.png"`,
		`"@type":"SoftwareApplication"`,
	} {
		if !strings.Contains(body, want) {
			t.Errorf("GET / missing %q in:\n%s", want, body)
		}
	}

	// 2. Docs route with trailing slash normalization
	rec = httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/docs/gpu/", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("GET /docs/gpu/ status = %d, want 200", rec.Code)
	}
	body = rec.Body.String()
	for _, want := range []string{
		"<title>Run code on the GPU | Vertex Docs</title>",
		`rel="canonical" href="https://vertexlang.org/docs/gpu"`,
		`"@type":"TechArticle"`,
		`"@type":"BreadcrumbList"`,
	} {
		if !strings.Contains(body, want) {
			t.Errorf("GET /docs/gpu/ missing %q", want)
		}
	}

	// 3. Unknown route returns real HTTP 404 with noindex + SPA shell
	rec = httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/does-not-exist", nil))
	if rec.Code != http.StatusNotFound {
		t.Fatalf("GET /does-not-exist status = %d, want 404", rec.Code)
	}
	if !strings.Contains(rec.Body.String(), `name="robots" content="noindex"`) {
		t.Errorf("404 response missing noindex")
	}
	if !strings.Contains(rec.Body.String(), `<div id="root">`) {
		t.Errorf("404 response missing SPA root mount")
	}

	// 4. Static robots.txt served directly, meta.json hidden
	rec = httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/robots.txt", nil))
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), "User-agent:") {
		t.Fatalf("GET /robots.txt failed: %d", rec.Code)
	}
	rec = httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/meta.json", nil))
	if rec.Code != http.StatusNotFound {
		t.Fatalf("GET /meta.json status = %d, want 404", rec.Code)
	}
}
