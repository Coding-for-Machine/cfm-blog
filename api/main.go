package main

import (
	"encoding/json"
	"log"
	"os"

	"github.com/Coding-for-Machine/cfm-blog/internal/handlers"
	"github.com/Coding-for-Machine/cfm-blog/internal/middleware"
	"github.com/flosch/pongo2/v6"
	"github.com/gofiber/fiber/v3"
	"github.com/gofiber/fiber/v3/middleware/compress"
	"github.com/gofiber/fiber/v3/middleware/logger"
	"github.com/gofiber/fiber/v3/middleware/recover"
	fstatic "github.com/gofiber/fiber/v3/middleware/static"
	"github.com/gofiber/template/django/v3"
)

func init() {
	pongo2.RegisterFilter("json", func(in *pongo2.Value, param *pongo2.Value) (*pongo2.Value, *pongo2.Error) {
		res, err := json.Marshal(in.Interface())
		if err != nil {
			return nil, &pongo2.Error{Sender: "filter:json", OrigError: err}
		}
		return pongo2.AsSafeValue(string(res)), nil
	})
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "3000"
	}

	// ── Template engine: Django (Jinja2) ─────────────────────────────────────
	// "./templates" o'rniga "templates" ishlatish v3 da barqarorroq
	engine := django.New("templates", ".html")
	engine.Reload(true) // Ishlab chiqarishda (production) buni false qiling

	// ── Custom template functions ─────────────────────────────────────────────
	engine.AddFunc("tagEmoji", func(tag string) string {
		m := map[string]string{
			"Texnologiya": "🚀", "Dizayn": "🎨",
			"Video": "🎬", "Dasturlash": "💻", "Hayot": "✨",
		}
		if e, ok := m[tag]; ok {
			return e
		}
		return "📝"
	})
	engine.AddFunc("json", func(v interface{}) string {
		a, _ := json.Marshal(v)
		return string(a)
	})

	engine.AddFunc("tagColor", func(tag string) string {
		m := map[string]string{
			"Texnologiya": "tag-tech", "Dizayn": "tag-design",
			"Video": "tag-video", "Dasturlash": "tag-code", "Hayot": "tag-life",
		}
		if c, ok := m[tag]; ok {
			return c
		}
		return "tag-default"
	})

	engine.AddFunc("add", func(a, b int) int { return a + b })
	engine.AddFunc("gt", func(a, b int) bool { return a > b })

	// Slice funksiyasi uchun xavfsiz tekshiruv qo'shildi
	engine.AddFunc("slice", func(s interface{}, start, end int) interface{} {
		// Slice ekanligini tekshirish string yoki slice uchun ishlaydi
		str, ok := s.(string)
		if ok {
			if end > len(str) {
				end = len(str)
			}
			return str[start:end]
		}
		return s
	})

	// ── Fiber app ─────────────────────────────────────────────────────────────
	app := fiber.New(fiber.Config{
		Views: engine,
		// ViewsLayout bu yerda kerak emas, chunki .html fayllarda {% extends %} bor
	})

	// ── Global middleware ─────────────────────────────────────────────────────
	app.Use(recover.New())
	app.Use(logger.New(logger.Config{
		Format: "${time} | ${status} | ${latency} | ${method} | ${path}\n",
	}))
	app.Use(compress.New())
	app.Use(middleware.InjectUser)

	// ── Static files ──────────────────────────────────────────────────────────
	// v3 uchun Static sozlamasi
	app.Get("/static/*", fstatic.New("./static"))

	// ── Page routes ───────────────────────────────────────────────────────────
	app.Get("/", handlers.Home)
	app.Get("/post/:slug", handlers.PostDetail)

	// Auth
	auth := app.Group("/")
	auth.Get("/login", handlers.LoginPage)
	auth.Post("/login", handlers.LoginPost)
	auth.Get("/register", handlers.RegisterPage)
	auth.Post("/register", handlers.RegisterPost)
	auth.Post("/otp/verify", handlers.OTPPost)
	auth.Post("/otp/resend", handlers.ResendOTP)
	auth.Get("/logout", handlers.Logout)

	// Protected (Avtorizatsiyadan o'tganlar uchun)
	app.Get("/write", middleware.AuthRequired, handlers.WritePage)
	app.Post("/write", middleware.AuthRequired, handlers.WritePost)
	app.Get("/profile", middleware.AuthRequired, handlers.ProfilePage)

	// ── API routes ────────────────────────────────────────────────────────────
	api := app.Group("/api")
	api.Post("/posts/:id/like", handlers.APILike)
	api.Post("/posts/:id/comments", handlers.APIComment)
	api.Post("/posts/:postID/comments/:commentID/like", handlers.APICommentLike)
	api.Get("/stats", handlers.APIStats)

	// 404 - Barcha routelardan keyin qo'yiladi
	app.Use(handlers.NotFound)

	log.Printf("🚀 INKWELL server started on http://localhost:%s\n", port)
	log.Fatal(app.Listen(":" + port))
}
