package repository

import (
	"context"
	"fmt"

	"github.com/Coding-for-Machine/cfm-blog/internal/models"
	"github.com/jackc/pgx/v5/pgxpool"
)

type PostRepository struct {
	pool *pgxpool.Pool
}

func NewPostRepository(pool *pgxpool.Pool) *PostRepository {
	return &PostRepository{pool: pool}
}

func (r *PostRepository) GetPosts(ctx context.Context, limit, offset int) ([]models.Post, error) {
	// Sxemadagi blog_post jadvalidan barcha kerakli ustunlarni tanlaymiz
	query := `
		SELECT 
			id, title, slug, body, publish, created, updated, status, 
			views, author_id, auto_thumbnail, duration, file, 
			hls_url, likes_count, poster, processing_status 
		FROM blog_post 
		WHERE status = 'PB' 
		ORDER BY publish DESC 
		LIMIT $1 OFFSET $2`

	rows, err := r.pool.Query(ctx, query, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("querying posts failed: %w", err)
	}
	defer rows.Close()

	var posts []models.Post
	for rows.Next() {
		var p models.Post
		// models.Post structidagi maydonlarga Scan qilamiz
		err := rows.Scan(
			&p.ID, &p.Title, &p.Slug, &p.Body, &p.Publish, &p.Created, &p.Updated, &p.Status,
			&p.Views, &p.AuthorID, &p.AutoThumbnail, &p.Duration, &p.File,
			&p.HlsURL, &p.LikesCount, &p.Poster, &p.ProcessingStatus,
		)
		if err != nil {
			return nil, fmt.Errorf("scanning post failed: %w", err)
		}
		posts = append(posts, p)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("rows error: %w", err)
	}

	return posts, nil
}
