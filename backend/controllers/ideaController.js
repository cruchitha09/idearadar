const ideaModel = require('../models/ideaModel');
const nlpService = require('./nlpService');

exports.getAllIdeas = async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    const ideas = await ideaModel.getAllByUser(req.session.userId);
    res.json(ideas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getIdeaById = async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const idea = await ideaModel.getById(req.params.id);
    if (!idea) return res.status(404).json({ error: 'Idea not found' });
    if (idea.user_id !== req.session.userId) {
      return res.status(403).json({ error: 'Not authorized to view this idea' });
    }

    res.json(idea);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createIdea = async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const { title, description, category } = req.body;
    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }

    const idea = await ideaModel.create({
      userId: req.session.userId,
      title: title.trim(),
      description: description.trim(),
      category: category ? category.trim() : 'General',
    });

    res.status(201).json(idea);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateIdea = async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const id = req.params.id;
    const idea = await ideaModel.getById(id);
    if (!idea) return res.status(404).json({ error: 'Idea not found' });
    if (idea.user_id !== req.session.userId) {
      return res.status(403).json({ error: 'Not authorized to update this idea' });
    }

    const { title, description, category } = req.body;
    const updated = await ideaModel.update(id, {
      title: title?.trim(),
      description: description?.trim(),
      category: category?.trim(),
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteIdea = async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const idea = await ideaModel.getById(req.params.id);
    if (!idea) return res.status(404).json({ error: 'Idea not found' });
    if (idea.user_id !== req.session.userId) {
      return res.status(403).json({ error: 'Not authorized to delete this idea' });
    }

    await ideaModel.delete(req.params.id);
    res.json({ deleted: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getOverview = async (req, res) => {
  try {
    const allIdeas = await ideaModel.getAll();
    const userIdeas = await ideaModel.getAllByUser(req.session.userId);

    const totalIdeas = allIdeas.length;
    const categories = new Set(allIdeas.map((idea) => (idea.category || 'General').trim()));
    const categoriesCount = categories.size;
    const yourIdeas = userIdeas.length;

    const categoryCounts = allIdeas.reduce((acc, idea) => {
      const category = (idea.category || 'General').trim();
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});

    const trendingCategories = Object.entries(categoryCounts)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const today = new Date();
    const todayDay = today.getDate();
    const todayMonth = today.getMonth();
    const todayYear = today.getFullYear();

    const recentCounts = allIdeas.reduce((acc, idea) => {
      const created = new Date(idea.created_at);
      if (
        created.getDate() === todayDay &&
        created.getMonth() === todayMonth &&
        created.getFullYear() === todayYear
      ) {
        const category = (idea.category || 'General').trim();
        acc[category] = (acc[category] || 0) + 1;
      }
      return acc;
    }, {});

    const recentActivity = Object.entries(recentCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([category, count]) => `${count} new ideas submitted today in ${category}`);

    if (recentActivity.length === 0) {
      recentActivity.push('No new ideas submitted today yet.');
    }

    res.json({
      totalIdeas,
      categoriesCount,
      yourIdeas,
      trendingCategories,
      recentActivity,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.findSimilarIdeas = async (req, res) => {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
    const category = typeof req.body.category === 'string' && req.body.category.trim() ? req.body.category.trim() : 'General';
    // Require a reasonably detailed description so semantic model has enough context
    if (!description || description.length < 20) {
      return res.status(400).json({
        error:
          'Please provide a more detailed description for accurate similarity detection — at least 2-3 sentences describing what your project does.',
      });
    }

    const text = [title, description].filter(Boolean).join('. ');

    const otherIdeas = await ideaModel.getAllOthers(req.session.userId);

    if (otherIdeas.length === 0) {
      return res.json({ scores: [], highest_similarity: 0, average_similarity: 0 });
    }

    const candidates = otherIdeas.map((idea) => ({
      id: idea.id,
      title: idea.project_title,
      description: idea.description,
      category: idea.category || 'General',
      project: `${idea.project_title}. ${idea.description}`,
    }));

    const response = await nlpService.scoreSimilarity({
      input_text: text,
      input_category: category,
      existing_projects: candidates,
    });

    const topMatches = Array.isArray(response) ? response : [];
    const candidateById = candidates.reduce((map, candidate) => {
      map[candidate.id] = {
        id: candidate.id,
        project_title: candidate.title,
        title: candidate.title,
        description: candidate.description,
        category: candidate.category,
      };
      return map;
    }, {});

    const scores = topMatches.map((item) => ({
      similarity: Number(item.similarity),
      matchingConcepts: item.matching_concepts || item.matchingConcepts || [],
      matchExplanation: item.match_explanation || item.matchExplanation || '',
      idea: candidateById[item.candidate_id] || {
        project_title: item.project || item.candidate || 'Matched project',
        title: item.project || item.candidate || 'Matched project',
        description: 'Similarity score against another student submission.',
      },
    }));

    const highestSimilarity = scores.length ? Math.max(...scores.map((item) => item.similarity)) : 0;
    const averageSimilarity = scores.length
      ? Number((scores.reduce((sum, item) => sum + item.similarity, 0) / scores.length).toFixed(2))
      : 0;

    res.json({ scores, highest_similarity: highestSimilarity, average_similarity: averageSimilarity });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
