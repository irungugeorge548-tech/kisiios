CREATE DATABASE IF NOT EXISTS shinecity;
USE shinecity;
CREATE TABLE IF NOT EXISTS workspaces(id VARCHAR(80) PRIMARY KEY, pass_hash CHAR(64) NOT NULL, data LONGTEXT NOT NULL, updated BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token CHAR(48) PRIMARY KEY, workspace VARCHAR(80), user_id VARCHAR(40), role VARCHAR(20), expires BIGINT);
CREATE TABLE IF NOT EXISTS vault(workspace VARCHAR(80) PRIMARY KEY, blob LONGTEXT, updated BIGINT);
CREATE TABLE IF NOT EXISTS leads(id VARCHAR(40) PRIMARY KEY, workspace VARCHAR(80), payload LONGTEXT, estimate INT, status VARCHAR(20) DEFAULT 'new', created BIGINT, INDEX w(workspace,status));
CREATE TABLE IF NOT EXISTS throttle(k VARCHAR(120) PRIMARY KEY, hits INT, window_start BIGINT);
CREATE TABLE IF NOT EXISTS mpesa_requests(checkout_id VARCHAR(120) PRIMARY KEY, merchant_id VARCHAR(120), workspace VARCHAR(80), job_id VARCHAR(40), phone VARCHAR(20), amount DECIMAL(12,2), status VARCHAR(20) DEFAULT 'pending', result_code VARCHAR(10), result_desc VARCHAR(255), receipt VARCHAR(40), created BIGINT, paid_at BIGINT, INDEX ws(workspace,status));
CREATE TABLE IF NOT EXISTS sms_log(id BIGINT AUTO_INCREMENT PRIMARY KEY, workspace VARCHAR(80), recipient VARCHAR(20), message TEXT, status VARCHAR(60), cost VARCHAR(20), created BIGINT);