-- MindRace features (also auto-created by worker ensureFeatures)
CREATE TABLE IF NOT EXISTS feature_claims(user_id INTEGER,key TEXT,created INTEGER,PRIMARY KEY(user_id,key));
CREATE TABLE IF NOT EXISTS feature_kv(user_id INTEGER,key TEXT,value TEXT,PRIMARY KEY(user_id,key));
CREATE TABLE IF NOT EXISTS daily_results(user_id INTEGER,day TEXT,score INTEGER,correct INTEGER,total INTEGER,created INTEGER,PRIMARY KEY(user_id,day));
CREATE TABLE IF NOT EXISTS weekly_scores(user_id INTEGER,week TEXT,points INTEGER DEFAULT 0,wins INTEGER DEFAULT 0,games INTEGER DEFAULT 0,PRIMARY KEY(user_id,week));
