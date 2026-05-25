const success = (data = null, message = 'success', code = 200) => {
  return { code, message, data };
};

const error = (message = 'error', code = 500, errors = null) => {
  return { code, message, errors };
};

module.exports = { success, error };