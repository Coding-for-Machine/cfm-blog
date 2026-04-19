package handlers

import (
	"strconv"

	"github.com/Coding-for-Machine/cfm-blog/internal/models"
	"github.com/Coding-for-Machine/cfm-blog/internal/repository"
	"github.com/gofiber/fiber/v3"
)

// PostHandler struct-i repository-ni o'ziga qabul qiladi
type PostHandler struct {
	Repo *repository.PostRepository
}

// GetPostsAPI - Barcha postlarni JSON formatida qaytaradi
func (h *PostHandler) GetPostsAPI(c fiber.Ctx) error {
	// Query parametrlari orqali pagination (ixtiyoriy)
	limitStr := c.Query("limit", "10")
	offsetStr := c.Query("offset", "0")

	limit, _ := strconv.Atoi(limitStr)
	offset, _ := strconv.Atoi(offsetStr)

	// Repository-dan postlarni olamiz
	posts, err := h.Repo.GetPosts(c.Context(), limit, offset)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"success": false,
			"message": "Ma'lumotlarni yuklashda xatolik",
			"error":   err.Error(),
		})
	}

	// Bo'sh natija chiqsa nil o'rniga [] qaytarish uchun
	if posts == nil {
		posts = []models.Post{}
	}

	// JSON javob qaytaramiz
	return c.Status(fiber.StatusOK).JSON(fiber.Map{
		"success": true,
		"count":   len(posts),
		"data":    posts,
	})
}
