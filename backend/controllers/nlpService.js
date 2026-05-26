const axios = require('axios');

const NLP_SERVICE_URL =
  process.env.FLASK_API_URL ||
  process.env.NLP_SERVICE_URL ||
  'http://localhost:5001/api/v1/similarity';

exports.scoreSimilarity = async (payload, candidates) => {
  const body =
    typeof payload === 'object' && payload !== null && !Array.isArray(payload)
      ? payload
      : {
          input_text: payload,
          existing_projects: candidates,
        };

  try {
    const response = await axios.post(NLP_SERVICE_URL, body);
    return response.data;
  } catch (error) {
    if (error.response) {
      const message = error.response.data?.error || error.response.statusText || 'NLP service returned an error';
      throw new Error(`NLP service error: ${message}`);
    }
    throw new Error('Unable to reach NLP service. Please make sure the NLP service is running.');
  }
};
