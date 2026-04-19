package middleware

import (
	"encoding/base64"
	"encoding/json"
	"strings"

	"github.com/Coding-for-Machine/cfm-blog/internal/models"
	"github.com/gofiber/fiber/v3"
)

const SessionCookie = "iw_session"

// Encode session to base64 JSON (simple, no external deps)
func EncodeSession(s models.Session) string {
	b, _ := json.Marshal(s)
	return base64.StdEncoding.EncodeToString(b)
}

func DecodeSession(token string) (*models.Session, bool) {
	b, err := base64.StdEncoding.DecodeString(token)
	if err != nil {
		return nil, false
	}
	var s models.Session
	if err := json.Unmarshal(b, &s); err != nil {
		return nil, false
	}
	if s.UserID == "" {
		return nil, false
	}
	return &s, true
}

// GetSession from cookie (may return nil)
func GetSession(c fiber.Ctx) *models.Session {
	token := c.Cookies(SessionCookie)
	if token == "" {
		return nil
	}
	// URL-decode if needed
	token = strings.ReplaceAll(token, " ", "+")
	sess, ok := DecodeSession(token)
	if !ok {
		return nil
	}
	return sess
}

// AuthRequired middleware — redirect to login if not logged in
func AuthRequired(c fiber.Ctx) error {
	if GetSession(c) == nil {
		return c.Redirect().To("/login?next=" + c.Path())
	}
	return c.Next()
}

// InjectUser middleware — injects current user into locals for all templates
func InjectUser(c fiber.Ctx) error {
	sess := GetSession(c)
	if sess != nil {
		c.Locals("user", fiber.Map{
			"id":    sess.UserID,
			"name":  sess.Name,
			"email": sess.Email,
			"role":  sess.Role,
			"initials": func() string {
				if len(sess.Name) > 0 {
					return strings.ToUpper(string([]rune(sess.Name)[0]))
				}
				return "U"
			}(),
		})
		c.Locals("isLoggedIn", true)
	} else {
		c.Locals("user", nil)
		c.Locals("isLoggedIn", false)
	}
	// Site stats for all pages
	stats := models.GetSiteStats()
	c.Locals("siteStats", stats)
	return c.Next()
}
