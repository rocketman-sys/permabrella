CREATE TABLE IF NOT EXISTS engagement_daily (
  day date NOT NULL,
  metric varchar(24) NOT NULL CHECK (metric IN ('search_hit', 'search_empty', 'contact', 'website', 'calendar')),
  total integer NOT NULL DEFAULT 1 CHECK (total > 0),
  PRIMARY KEY (day, metric)
);
