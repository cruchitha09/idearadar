CREATE DATABASE IF NOT EXISTS idearadar CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE idearadar;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ideas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  project_title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(100) DEFAULT 'General',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_ideas_user_id ON ideas(user_id);
CREATE INDEX idx_ideas_category ON ideas(category);

-- Sample user
INSERT INTO users (username, password_hash) VALUES ('student1', '$2b$10$dummy.hash.for.demo');

-- Sample project ideas with detailed descriptions
INSERT INTO ideas (user_id, project_title, description, category) VALUES
  (1, 'AI health coach', 'A personalized wellness assistant that helps users track their daily health metrics including calories, steps, water intake, and sleep patterns. The system suggests customized nutrition plans and workout routines based on individual fitness goals. It also provides mental health guidance through mood tracking and stress management techniques. Users can set health targets and receive daily reminders and progress reports.', 'Healthcare'),
  
  (1, 'Remote collaboration whiteboard', 'A virtual workspace designed for distributed and remote teams to collaborate effectively in real time. Team members can create shared whiteboards, sticky notes, and diagrams to brainstorm ideas together. The platform includes project planning tools, task assignment, progress tracking, and integrated video call support. It helps remote teams stay organized and maintain productivity across different time zones.', 'Productivity'),
  
  (1, 'Sustainable fashion marketplace', 'An e-commerce platform dedicated to sustainable and eco-conscious fashion brands. Sellers can list their products with transparent supply chain information showing where materials are sourced and how items are manufactured. Buyers can filter products by sustainability rating, material type, and ethical certification. The platform includes secure checkout, order tracking, and a community review system for conscious consumers.', 'E-commerce'),
  
  (1, 'Community skill swap app', 'An education platform that connects people who want to learn new skills with those willing to teach them in exchange for learning something else. Users create profiles listing skills they can teach and skills they want to learn. The system matches compatible learners and teachers for local or online one-on-one sessions, workshops, and mentorship programs. It includes a rating system and session scheduling tools.', 'Education'),
  
  (1, 'Resume screening system', 'An HR automation tool designed to streamline the recruitment process for companies. The system automatically parses uploaded resumes and extracts key information like skills, experience, education, and certifications. It then scores each applicant against specific role requirements defined by the recruiter and ranks candidates by suitability. The platform flags top talent, reduces manual screening time, and helps HR teams make faster hiring decisions.', 'HR');