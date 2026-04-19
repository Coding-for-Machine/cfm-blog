package main

import (
	"log"

	"github.com/gofiber/fiber/v3"
	"github.com/gofiber/fiber/v3/middleware/static"
	"github.com/gofiber/template/django/v3"
)

func main() {
	// 1. Engine sozlash
	engine := django.New("./templates", ".html")

	// 2. App-ni yaratish
	app := fiber.New(fiber.Config{
		Views: engine,
	})

	// 3. Statik fayllarni ulash (CSS, JS uchun kerak bo'ladi)
	app.Get("/static/*", static.New("./static"))
	// 4. Route
	app.Get("/", func(c fiber.Ctx) error {
		// templates/home/index.html faylini qidiradi
		return c.Render("home/index", fiber.Map{
			"Title": "Blog - Bosh sahifa",
		})
	})

	// 5. Portni tinglash (ikki nuqta bilan)
	log.Fatal(app.Listen(":8081"))
}
