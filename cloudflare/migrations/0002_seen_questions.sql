CREATE TABLE IF NOT EXISTS seen_questions(user_id INTEGER,qkey TEXT,seen_at INTEGER,PRIMARY KEY(user_id,qkey));
