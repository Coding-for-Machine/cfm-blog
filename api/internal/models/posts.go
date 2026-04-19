package models

import (
	"time"
)

// Status doimiylari (Django Status choices kabi)
const (
	StatusDraft     = "DF"
	StatusPublished = "PB"

	ProcessPending    = "pending"
	ProcessProcessing = "processing"
	ProcessCompleted  = "completed"
	ProcessFailed     = "failed"
)

// BaseUser - "users" jadvali
type BaseUser struct {
	ID         int64     `json:"id"`
	TelegramID int64     `json:"telegram_id"`
	Username   string    `json:"username,omitempty"`
	Phone      string    `json:"phone,omitempty"`
	FullName   string    `json:"full_name,omitempty"`
	SessionID  int       `json:"session_id,omitempty"`
	IsActive   bool      `json:"is_active"`
	CreatedAt  time.Time `json:"created_at"`
}

type Post struct {
	ID       int64     `json:"id"`
	Title    string    `json:"title"`
	Slug     string    `json:"slug"`
	Body     string    `json:"body"`
	Publish  time.Time `json:"publish"`
	Created  time.Time `json:"created"`
	Updated  time.Time `json:"updated"`
	Status   string    `json:"status"` // 'DF' yoki 'PB'
	Views    int32     `json:"views"`
	AuthorID int64     `json:"author_id"`

	// Nullable maydonlar (Pointer ishlatamiz)
	AutoThumbnail    *string  `json:"auto_thumbnail"`
	Duration         *float64 `json:"duration"`
	File             string   `json:"file"` // Not Null
	HlsURL           *string  `json:"hls_url"`
	LikesCount       int64    `json:"likes_count"`
	Poster           *string  `json:"poster"`
	ProcessingStatus string   `json:"processing_status"` // Not Null
}

// Comment - "comments" jadvali
type Comment struct {
	ID      int64     `json:"id"`
	PostID  int64     `json:"post_id"`
	UserID  *int64    `json:"user_id"` // Anonymous commentlar uchun nullable
	Body    string    `json:"body"`
	Created time.Time `json:"created"`
	Active  bool      `json:"active"`

	User *BaseUser `json:"user,omitempty"`
}

// Like - "likes" jadvali
type Like struct {
	ID        int64     `json:"id"`
	UserID    int64     `json:"user_id"`
	PostID    int64     `json:"post_id"`
	CreatedAt time.Time `json:"created_at"`
}
