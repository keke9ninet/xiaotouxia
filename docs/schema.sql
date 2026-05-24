-- 小投虾数据库建表脚本 (PostgreSQL)

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  open_id VARCHAR(128) UNIQUE,
  role VARCHAR(16) NOT NULL CHECK (role IN ('investor', 'project')),
  name VARCHAR(64),
  avatar TEXT,
  company VARCHAR(128),
  title VARCHAR(64),
  phone VARCHAR(20),
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE projects (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  name VARCHAR(128) NOT NULL,
  industry VARCHAR(64),
  location VARCHAR(64),
  stage VARCHAR(32),
  amount DECIMAL(10,2),
  one_line_intro VARCHAR(256),
  team_intro TEXT,
  product_intro TEXT,
  market_analysis TEXT,
  business_model TEXT,
  competition TEXT,
  funding_usage TEXT,
  bp_url TEXT,
  bp_parse_status VARCHAR(16) DEFAULT 'none',
  bp_parsed_content JSONB,
  status VARCHAR(16) DEFAULT 'draft' CHECK (status IN ('draft','pending','approved','rejected')),
  view_count INTEGER DEFAULT 0,
  favorite_count INTEGER DEFAULT 0,
  comment_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE bp_versions (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id),
  file_url TEXT NOT NULL,
  file_size INTEGER,
  version_number INTEGER DEFAULT 1,
  parse_status VARCHAR(16) DEFAULT 'none',
  parsed_content JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE favorites (
  id SERIAL PRIMARY KEY,
  investor_id INTEGER REFERENCES users(id),
  project_id INTEGER REFERENCES projects(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(investor_id, project_id)
);

CREATE TABLE comments (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id),
  investor_id INTEGER REFERENCES users(id),
  content TEXT NOT NULL,
  score INTEGER CHECK (score >= 1 AND score <= 5),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE appointments (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id),
  investor_id INTEGER REFERENCES users(id),
  proposed_time TIMESTAMPTZ,
  status VARCHAR(16) DEFAULT 'pending' CHECK (status IN ('pending','confirmed','rejected','cancelled')),
  meeting_link TEXT,
  investor_note TEXT,
  project_note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  type VARCHAR(32) CHECK (type IN ('system','comment','appointment','favorite','status_change')),
  title VARCHAR(128),
  content TEXT,
  related_id INTEGER,
  read BOOLEAN DEFAULT false,
  channel VARCHAR(32) DEFAULT 'web',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE chat_sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  channel VARCHAR(16) DEFAULT 'web',
  session_state JSONB,
  last_message_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_industry ON projects(industry);
CREATE INDEX idx_projects_location ON projects(location);
CREATE INDEX idx_projects_stage ON projects(stage);
CREATE INDEX idx_favorites_investor ON favorites(investor_id);
CREATE INDEX idx_comments_project ON comments(project_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, read);
