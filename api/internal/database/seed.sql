-- seed.sql

PRAGMA foreign_keys = ON;

-- =========================
-- USERS
-- =========================

INSERT OR IGNORE INTO users (id, email, username, password_hash, avatar_filename, is_active) VALUES
    (1, 'alice@example.com', 'alice', '$2a$10$mockhashalice1234567890', NULL, 1),
    (2, 'bob@example.com', 'bob', '$2a$10$mockhashbob123456789012', NULL, 1),
    (3, 'charlie@example.com', 'charlie', '$2a$10$mockhashcharlie12345678', NULL, 1),
    (4, 'diana@example.com', 'diana', '$2a$10$mockhashdiana1234567890', NULL, 1),
    (5, 'inactive@example.com', 'inactive_user', '$2a$10$mockhashinactive123456', NULL, 0);

-- =========================
-- SESSIONS
-- =========================

INSERT OR IGNORE INTO sessions (id, user_id, status, expires_at, created_at) VALUES
    ('session_alice_001', 1, 1, '2026-12-31 23:59:59', '2026-09-01 10:00:00'),
    ('session_bob_001', 2, 1, '2026-12-31 23:59:59', '2026-09-02 11:30:00'),
    ('session_charlie_expired_001', 3, 0, '2026-01-01 00:00:00', '2025-12-01 09:00:00');

-- =========================
-- CATEGORIES
-- =========================

INSERT OR IGNORE INTO categories (id, name) VALUES
    (1, 'General'),
    (2, 'Go'),
    (3, 'Web Development'),
    (4, 'Databases'),
    (5, 'Frontend'),
    (6, 'Backend'),
    (7, 'Docker'),
    (8, 'Help');

-- =========================
-- POSTS
-- =========================

INSERT OR IGNORE INTO posts (
    id,
    user_id,
    title,
    content,
    is_deleted,
    created_at,
    updated_at,
    deleted_at
) VALUES
    (
        1,
        1,
        'How to structure a Go web project?',
        'Example discussion about organizing handlers, models, repositories, templates, and static files in a Go web application.',
        0,
        '2026-09-01 12:00:00',
        NULL,
        NULL
    ),
    (
        2,
        2,
        'SQLite foreign keys are not working',
        'I added FOREIGN KEY constraints, but deleting a user does not delete related posts. Do I need to enable something in SQLite?',
        0,
        '2026-09-01 13:20:00',
        NULL,
        NULL
    ),
    (
        3,
        3,
        'Should I use JavaScript for likes?',
        'My project is mostly written in Go with server-side templates. Is it okay if likes reload the page, or should I use JavaScript and fetch?',
        0,
        '2026-09-02 09:45:00',
        NULL,
        NULL
    ),
    (
        4,
        1,
        'Dockerfile for Go and SQLite forum',
        'I want to dockerize my Go forum project. What should a simple Dockerfile look like for this kind of app?',
        0,
        '2026-09-02 15:10:00',
        NULL,
        NULL
    ),
    (
        5,
        4,
        'Best way to validate registration form',
        'I need to validate email, username and password during registration. Should validation happen only on frontend or also on backend?',
        0,
        '2026-09-03 10:30:00',
        '2026-09-03 11:00:00',
        NULL
    ),
    (
        6,
        2,
        'Difference between handlers and services',
        'I often see handlers, services and repositories in Go projects. What logic should be placed in each layer?',
        0,
        '2026-09-04 17:25:00',
        NULL,
        NULL
    ),
    (
        7,
        2,
        'golang: building a simple HTTP server',
        'A practical guide to creating an HTTP server using net/http.',
        0,
        '2026-09-10 10:00:00',
        NULL,
        NULL
    ),
    (
        8,
        2,
        'golang: working with HTML templates',
        'Rendering HTML pages using the html/template package.',
        0,
        '2026-09-06 09:00:00',
        NULL,
        NULL
    ),
    (
        9,
        2,
        'golang: middleware for web applications',
        'Implementing logging, authentication and recovery middleware.',
        0,
        '2026-09-15 18:30:00',
        NULL,
        NULL
    ),
    (
        10,
        2,
        'golang: parsing query parameters',
        'Reading filters, sorting and pagination from URL query parameters.',
        0,
        '2026-09-08 14:00:00',
        NULL,
        NULL
    ),
    (
        11,
        2,
        'golang: context and request timeouts',
        'Using context to cancel database queries and handle request timeouts.',
        0,
        '2026-09-12 12:00:00',
        NULL,
        NULL
    ),
    (
        12,
        1,
        'golang: web application architecture',
        'This post should be excluded by the user_id filter.',
        0,
        '2026-09-20 10:00:00',
        NULL,
        NULL
    ),
    (
        13,
        2,
        'golang: slices and maps',
        'This post should be excluded by the category filter.',
        0,
        '2026-09-21 10:00:00',
        NULL,
        NULL
    ),
    (
        14,
        2,
        'Building a REST API',
        'This golang post should be excluded because its title does not match.',
        0,
        '2026-09-22 10:00:00',
        NULL,
        NULL
    );

-- =========================
-- POST CATEGORIES
-- =========================

INSERT OR IGNORE INTO post_categories (post_id, category_id) VALUES
    (1, 2),
    (1, 3),
    (1, 6),

    (2, 4),
    (2, 8),

    (3, 2),
    (3, 3),
    (3, 5),

    (4, 2),
    (4, 7),
    (4, 6),

    (5, 3),
    (5, 5),
    (5, 6),
    (5, 8),

    (6, 2),
    (6, 6),

    (7, 1),
    (7, 2),

    (8, 3),
    (8, 2),

    (9, 1),
    (9, 3),
    (9, 6),

    (10, 3),

    (11, 1),

    (12, 1),
    (12, 3),

    (13, 2),

    (14, 1),
    (14, 3);

-- =========================
-- COMMENTS
-- =========================

INSERT OR IGNORE INTO comments (
    id,
    post_id,
    user_id,
    parent_comment_id,
    content,
    created_at,
    updated_at
) VALUES
    (
        1,
        1,
        2,
        NULL,
        'I usually keep handlers thin and move database logic into repositories. Templates can stay in a separate templates directory.',
        '2026-09-01 12:15:00',
        NULL
    ),
    (
        2,
        1,
        3,
        NULL,
        'For a small project, do not overcomplicate it. handlers, models, templates and static folders are enough.',
        '2026-09-01 12:25:00',
        NULL
    ),
    (
        3,
        2,
        1,
        NULL,
        'In SQLite you need to enable foreign keys with PRAGMA foreign_keys = ON for each connection.',
        '2026-09-01 13:40:00',
        NULL
    ),
    (
        4,
        2,
        4,
        NULL,
        'Also check that your tables were created with ON DELETE CASCADE before inserting data.',
        '2026-09-01 14:00:00',
        NULL
    ),
    (
        5,
        3,
        1,
        NULL,
        'For the first version, normal POST forms are totally fine. JavaScript can be added later for better UX.',
        '2026-09-02 10:00:00',
        NULL
    ),
    (
        6,
        3,
        2,
        NULL,
        'I agree. Server-side rendered pages are enough for this type of project.',
        '2026-09-02 10:12:00',
        NULL
    ),
    (
        7,
        4,
        3,
        NULL,
        'Use a multi-stage Docker build if you want a smaller final image.',
        '2026-09-02 15:40:00',
        NULL
    ),
    (
        8,
        5,
        1,
        NULL,
        'Backend validation is required. Frontend validation is only for convenience.',
        '2026-09-03 10:45:00',
        NULL
    ),
    (
        9,
        5,
        2,
        NULL,
        'You should also hash passwords and never store plain text passwords.',
        '2026-09-03 10:50:00',
        NULL
    ),
    (
        10,
        6,
        4,
        NULL,
        'Handlers should parse requests and responses. Services should contain business logic. Repositories should work with the database.',
        '2026-09-04 17:40:00',
        NULL
    ),
    (
        11,
        6,
        1,
        NULL,
        'For a small forum, you can start simple and split layers later if the code grows.',
        '2026-09-04 18:00:00',
        NULL
    ),
    (
        12,
        1,
        1,
        1,
        'Thanks! Should validation also be moved into a service?',
        '2026-09-01 12:35:00',
        NULL
    ),
    (
        13,
        1,
        2,
        12,
        'Yes, business validation belongs in the service layer.',
        '2026-09-01 12:40:00',
        NULL
    ),
    (
        14,
        1,
        4,
        1,
        'This structure also makes repository testing easier.',
        '2026-09-01 12:50:00',
        NULL
    ),
    (
        15,
        1,
        1,
        2,
        'Agreed, I will start with a simple structure.',
        '2026-09-01 13:00:00',
        NULL
    ),
    (
        16,
        2,
        2,
        3,
        'Enabling foreign keys for each connection solved my issue.',
        '2026-09-01 14:05:00',
        NULL
    );

-- =========================
-- POST REACTIONS
-- =========================

INSERT OR IGNORE INTO post_reactions (user_id, post_id, is_like, created_at) VALUES
    -- Post 1: 3 likes
    (2, 1, 1, '2026-09-01 12:30:00'),
    (3, 1, 1, '2026-09-01 12:35:00'),
    (4, 1, 1, '2026-09-01 12:40:00'),

    -- Post 2: 2 likes, 1 dislike
    (1, 2, 1, '2026-09-01 14:10:00'),
    (3, 2, 1, '2026-09-01 14:15:00'),
    (4, 2, 0, '2026-09-01 14:20:00'),

    -- Post 3: 4 likes
    (1, 3, 1, '2026-09-02 10:20:00'),
    (2, 3, 1, '2026-09-02 10:25:00'),
    (4, 3, 1, '2026-09-02 10:30:00'),
    (5, 3, 1, '2026-09-02 10:35:00'),

    -- Post 4: 1 like
    (2, 4, 1, '2026-09-02 16:00:00'),

    -- Post 5: 5 likes
    (1, 5, 1, '2026-09-03 11:10:00'),
    (2, 5, 1, '2026-09-03 11:15:00'),
    (3, 5, 1, '2026-09-03 11:20:00'),
    (4, 5, 1, '2026-09-03 11:25:00'),
    (5, 5, 1, '2026-09-03 11:30:00'),

    -- Post 6: 2 likes, 2 dislikes
    (1, 6, 1, '2026-09-04 18:10:00'),
    (3, 6, 1, '2026-09-04 18:15:00'),
    (4, 6, 0, '2026-09-04 18:20:00'),
    (5, 6, 0, '2026-09-04 18:25:00');

-- =========================
-- COMMENT REACTIONS
-- =========================

INSERT OR IGNORE INTO comment_reactions (user_id, comment_id, is_like, created_at) VALUES
    (1, 1, 1, '2026-09-01 12:45:00'),
    (3, 1, 1, '2026-09-01 12:50:00'),
    (4, 1, 1, '2026-09-01 12:55:00'),

    (1, 2, 1, '2026-09-01 13:00:00'),
    (2, 2, 1, '2026-09-01 13:05:00'),

    (2, 3, 1, '2026-09-01 14:25:00'),
    (3, 3, 1, '2026-09-01 14:30:00'),
    (4, 3, 1, '2026-09-01 14:35:00'),

    (1, 4, 1, '2026-09-01 14:40:00'),
    (2, 4, 0, '2026-09-01 14:45:00'),

    (2, 5, 1, '2026-09-02 10:40:00'),
    (3, 5, 1, '2026-09-02 10:45:00'),
    (4, 5, 1, '2026-09-02 10:50:00'),

    (1, 6, 1, '2026-09-02 10:55:00'),
    (3, 6, 1, '2026-09-02 11:00:00'),

    (1, 7, 1, '2026-09-02 16:10:00'),
    (2, 7, 1, '2026-09-02 16:15:00'),

    (2, 8, 1, '2026-09-03 11:35:00'),
    (3, 8, 1, '2026-09-03 11:40:00'),
    (4, 8, 1, '2026-09-03 11:45:00'),

    (1, 9, 1, '2026-09-03 11:50:00'),
    (3, 9, 1, '2026-09-03 11:55:00'),

    (1, 10, 1, '2026-09-04 18:30:00'),
    (2, 10, 1, '2026-09-04 18:35:00'),
    (3, 10, 1, '2026-09-04 18:40:00'),

    (2, 11, 1, '2026-09-04 18:45:00'),
    (3, 11, 0, '2026-09-04 18:50:00');