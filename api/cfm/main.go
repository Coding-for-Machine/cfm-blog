package main

import (
	"context"
	"log"

	"github.com/Coding-for-Machine/cfm-blog/internal/config"
	"github.com/Coding-for-Machine/cfm-blog/internal/database"
	"github.com/Coding-for-Machine/cfm-blog/internal/handlers"
	"github.com/Coding-for-Machine/cfm-blog/internal/repository"
	"github.com/gofiber/fiber/v3"
	"github.com/gofiber/template/django/v3"
)

func main() {
	// 1. Engine sozlash
	engine := django.New("./templates", ".html")

	cfg := config.Load()
	ctx := context.Background()

	// 1. Bazani tekshirish
	dbPool, err := database.NewPostgresPool(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatal("DATABASE ERROR: ", err)
	}
	// defer ni faqat err == nil bo'lganda chaqirish kerak
	defer dbPool.Close()

	// 2. Repository va Handler (Nil emasligiga ishonch hosil qiling)
	postRepo := repository.NewPostRepository(dbPool)
	postHandler := &handlers.PostHandler{Repo: postRepo}

	app := fiber.New(fiber.Config{
		Views: engine,
	})

	// 3. Routelarni tekshiring
	// Agar GetHomePosts ni topolmasa, invalid handler xatosi chiqadi
	app.Get("/", postHandler.GetPostsAPI)

	log.Fatal(app.Listen(":" + cfg.ServerPort))
}
