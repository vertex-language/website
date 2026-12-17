// Command server serves the compiled Vite bundle over plain HTTP with
// per-route SEO metadata injection (Open Graph, Twitter cards, canonical URLs,
// JSON-LD structured data, and real HTTP 404 statuses for unknown routes).
//
// It listens on $PORT (default 8080, which is what Cloud Run provides), reads
// the bundle from $STATIC_DIR (default ./dist), and optionally overrides the
// canonical origin via $SITE_URL (default https://vertexlang.org).
package main

import (
	"bytes"
	"compress/gzip"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"html"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path"
	"path/filepath"
	"strings"
	"syscall"
	"time"
)

const (
	seoStart = "<!--seo:start-->"
	seoEnd   = "<!--seo:end-->"
)

type breadcrumb struct {
	Name string `json:"name"`
	Path string `json:"path"`
}

type routeMeta struct {
	Title       string       `json:"title"`
	Description string       `json:"description"`
	Type        string       `json:"type"`
	Breadcrumbs []breadcrumb `json:"breadcrumbs"`
}

type metaManifest struct {
	Site     string               `json:"site"`
	SiteName string               `json:"siteName"`
	Version  string               `json:"version"`
	OgImage  string               `json:"ogImage"`
	Routes   map[string]routeMeta `json:"routes"`
}

type seoRenderer struct {
	prefix   []byte
	suffix   []byte
	fallback []byte
	pages    map[string][]byte
	notFound []byte
}

func loadSEORenderer(root, siteOverride string) (*seoRenderer, error) {
	rawIndex, err := os.ReadFile(filepath.Join(root, "index.html"))
	if err != nil {
		return nil, err
	}

	r := &seoRenderer{
		fallback: rawIndex,
		pages:    make(map[string][]byte),
	}

	startIdx := bytes.Index(rawIndex, []byte(seoStart))
	endIdx := bytes.Index(rawIndex, []byte(seoEnd))
	if startIdx < 0 || endIdx < 0 || endIdx < startIdx {
		return r, nil
	}
	r.prefix = rawIndex[:startIdx]
	r.suffix = rawIndex[endIdx+len(seoEnd):]

	rawMeta, err := os.ReadFile(filepath.Join(root, "meta.json"))
	if err != nil {
		return r, nil
	}

	var manifest metaManifest
	if err := json.Unmarshal(rawMeta, &manifest); err != nil {
		return nil, fmt.Errorf("parse meta.json: %w", err)
	}

	site := strings.TrimRight(manifest.Site, "/")
	if siteOverride != "" {
		site = strings.TrimRight(siteOverride, "/")
	}
	if site == "" {
		site = "https://vertexlang.org"
	}
	siteName := manifest.SiteName
	if siteName == "" {
		siteName = "Vertex"
	}
	ogImage := site + "/og-image.png"

	for routePath, m := range manifest.Routes {
		head := renderSEOHead(site, siteName, manifest.Version, ogImage, routePath, m)
		r.pages[routePath] = r.wrap(head)
	}

	notFoundHead := fmt.Sprintf(`<title>Page not found | %s</title>
    <meta name="description" content="The page you are looking for does not exist or has moved." />
    <meta name="robots" content="noindex" />`, html.EscapeString(siteName))
	r.notFound = r.wrap(notFoundHead)

	return r, nil
}

func (r *seoRenderer) wrap(head string) []byte {
	if len(r.prefix) == 0 {
		return r.fallback
	}
	var buf bytes.Buffer
	buf.Grow(len(r.prefix) + len(head) + len(r.suffix))
	buf.Write(r.prefix)
	buf.WriteString(head)
	buf.Write(r.suffix)
	return buf.Bytes()
}

func (r *seoRenderer) render(routePath string) (body []byte, found bool) {
	if len(r.pages) == 0 {
		return r.fallback, true
	}
	key := routePath
	if key != "/" {
		key = strings.TrimRight(key, "/")
	}
	if page, ok := r.pages[key]; ok {
		return page, true
	}
	return r.notFound, false
}

func renderSEOHead(site, siteName, version, ogImage, routePath string, m routeMeta) string {
	canonical := site + routePath
	if routePath == "/" {
		canonical = site + "/"
	}
	ogType := m.Type
	if ogType == "" {
		ogType = "website"
	}

	jsonLD := buildJSONLD(site, siteName, version, ogImage, routePath, canonical, m)

	var b strings.Builder
	fmt.Fprintf(&b, "<title>%s</title>\n", html.EscapeString(m.Title))
	fmt.Fprintf(&b, "    <meta name=\"description\" content=\"%s\" />\n", html.EscapeString(m.Description))
	fmt.Fprintf(&b, "    <link rel=\"canonical\" href=\"%s\" />\n", html.EscapeString(canonical))
	fmt.Fprintf(&b, "    <meta property=\"og:site_name\" content=\"%s\" />\n", html.EscapeString(siteName))
	fmt.Fprintf(&b, "    <meta property=\"og:type\" content=\"%s\" />\n", html.EscapeString(ogType))
	fmt.Fprintf(&b, "    <meta property=\"og:title\" content=\"%s\" />\n", html.EscapeString(m.Title))
	fmt.Fprintf(&b, "    <meta property=\"og:description\" content=\"%s\" />\n", html.EscapeString(m.Description))
	fmt.Fprintf(&b, "    <meta property=\"og:url\" content=\"%s\" />\n", html.EscapeString(canonical))
	fmt.Fprintf(&b, "    <meta property=\"og:image\" content=\"%s\" />\n", html.EscapeString(ogImage))
	b.WriteString("    <meta property=\"og:image:width\" content=\"1200\" />\n")
	b.WriteString("    <meta property=\"og:image:height\" content=\"630\" />\n")
	b.WriteString("    <meta name=\"twitter:card\" content=\"summary_large_image\" />\n")
	fmt.Fprintf(&b, "    <meta name=\"twitter:title\" content=\"%s\" />\n", html.EscapeString(m.Title))
	fmt.Fprintf(&b, "    <meta name=\"twitter:description\" content=\"%s\" />\n", html.EscapeString(m.Description))
	fmt.Fprintf(&b, "    <meta name=\"twitter:image\" content=\"%s\" />\n", html.EscapeString(ogImage))
	if jsonLD != "" {
		// Prevent closing the script tag prematurely inside JSON strings.
		safeJSON := strings.ReplaceAll(jsonLD, "</", "<\\/")
		fmt.Fprintf(&b, "    <script type=\"application/ld+json\">%s</script>", safeJSON)
	}
	return b.String()
}

func buildJSONLD(site, siteName, version, ogImage, routePath, canonical string, m routeMeta) string {
	graph := make([]any, 0, 2)
	if routePath == "/" {
		graph = append(graph, map[string]any{
			"@type":       "WebSite",
			"name":        siteName,
			"url":         site + "/",
			"description": m.Description,
		})
		graph = append(graph, map[string]any{
			"@type":               "SoftwareApplication",
			"name":                siteName,
			"applicationCategory": "DeveloperApplication",
			"operatingSystem":     "macOS, Linux, Windows",
			"softwareVersion":     version,
			"url":                 site + "/",
			"downloadUrl":         site + "/download",
			"image":               ogImage,
			"license":             "https://github.com/vertex-language/vertex/blob/main/LICENSE-MIT",
			"offers": map[string]any{
				"@type":         "Offer",
				"price":         "0",
				"priceCurrency": "USD",
			},
		})
	} else {
		pageType := "WebPage"
		if m.Type == "article" {
			pageType = "TechArticle"
		}
		graph = append(graph, map[string]any{
			"@type":       pageType,
			"headline":    m.Title,
			"description": m.Description,
			"url":         canonical,
			"image":       ogImage,
			"publisher": map[string]any{
				"@type": "Organization",
				"name":  siteName,
				"url":   site + "/",
			},
		})
		if len(m.Breadcrumbs) > 1 {
			items := make([]map[string]any, 0, len(m.Breadcrumbs))
			for i, bc := range m.Breadcrumbs {
				itemURL := site + bc.Path
				if bc.Path == "/" {
					itemURL = site + "/"
				}
				items = append(items, map[string]any{
					"@type":    "ListItem",
					"position": i + 1,
					"name":     bc.Name,
					"item":     itemURL,
				})
			}
			graph = append(graph, map[string]any{
				"@type":           "BreadcrumbList",
				"itemListElement": items,
			})
		}
	}

	payload := map[string]any{
		"@context": "https://schema.org",
		"@graph":   graph,
	}
	raw, err := json.Marshal(payload)
	if err != nil {
		return ""
	}
	return string(raw)
}

func main() {
	root := env("STATIC_DIR", "dist")
	addr := ":" + env("PORT", "8080")
	siteURL := os.Getenv("SITE_URL")

	seo, err := loadSEORenderer(root, siteURL)
	if err != nil {
		log.Fatalf("no bundle found in %q: %v", root, err)
	}
	log.Printf("loaded %d SEO routes from %s", len(seo.pages), root)

	srv := &http.Server{
		Addr:              addr,
		Handler:           gzipped(spa(root, seo)),
		ReadHeaderTimeout: 10 * time.Second,
		IdleTimeout:       120 * time.Second,
	}

	go func() {
		log.Printf("serving %s on %s", root, addr)
		if err := srv.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {
			log.Fatal(err)
		}
	}()

	// Cloud Run sends SIGTERM before stopping an instance.
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGTERM, os.Interrupt)
	<-stop

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Printf("shutdown: %v", err)
	}
}

// spa serves files from root and renders per-route SEO HTML for app routes.
func spa(root string, seo *seoRenderer) http.Handler {
	files := http.FileServer(http.Dir(root))

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			w.Header().Set("Allow", "GET, HEAD")
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
			return
		}

		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Referrer-Policy", "strict-origin-when-cross-origin")

		clean := path.Clean("/" + r.URL.Path)
		info, err := os.Stat(filepath.Join(root, filepath.FromSlash(clean)))
		exists := err == nil && !info.IsDir()

		switch {
		case exists && strings.HasPrefix(clean, "/assets/"):
			// Vite fingerprints everything under /assets/, so it never changes.
			w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
			files.ServeHTTP(w, r)
		case exists && clean != "/index.html" && clean != "/meta.json":
			w.Header().Set("Cache-Control", "public, max-age=3600")
			files.ServeHTTP(w, r)
		case path.Ext(clean) != "" && clean != "/index.html":
			// A missing file (favicon, script, image) is a 404, not an app route.
			http.NotFound(w, r)
		default:
			body, found := seo.render(clean)
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			w.Header().Set("Cache-Control", "no-cache")
			if !found {
				w.WriteHeader(http.StatusNotFound)
			}
			if r.Method != http.MethodHead {
				_, _ = w.Write(body)
			}
		}
	})
}

type gzipWriter struct {
	http.ResponseWriter
	zw *gzip.Writer
}

func (g gzipWriter) Write(b []byte) (int, error) { return g.zw.Write(b) }

// gzipped compresses text responses for clients that accept it.
func gzipped(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !strings.Contains(r.Header.Get("Accept-Encoding"), "gzip") || r.Method == http.MethodHead || !compressible(r.URL.Path) {
			next.ServeHTTP(w, r)
			return
		}
		w.Header().Set("Content-Encoding", "gzip")
		w.Header().Add("Vary", "Accept-Encoding")
		w.Header().Del("Content-Length")
		zw := gzip.NewWriter(w)
		defer zw.Close()
		next.ServeHTTP(gzipWriter{w, zw}, r)
	})
}

// compressible reports whether a path is text worth compressing. Extensionless
// paths are app routes that resolve to index.html.
func compressible(p string) bool {
	switch strings.ToLower(path.Ext(p)) {
	case "", ".html", ".js", ".css", ".json", ".svg", ".txt", ".map", ".xml":
		return true
	}
	return false
}

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
