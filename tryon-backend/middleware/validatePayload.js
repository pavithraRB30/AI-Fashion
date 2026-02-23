const isDefined = (value) => value !== undefined && value !== null;
const isString = (value) => typeof value === 'string' && value.trim() !== '';
const isEmail = (value) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return typeof value === 'string' && emailRegex.test(value);
};

const validateRegisterPayload = (payload) => {
  if (!isDefined(payload.fullName) || !isString(payload.fullName)) {
    throw { statusCode: 400, message: 'Invalid or missing username' };
  }
  if (!isDefined(payload.email) || !isEmail(payload.email)) {
    throw { statusCode: 400, message: 'Invalid or missing email' };
  }
  if (!isDefined(payload.password) || !isString(payload.password)) {
    throw { statusCode: 400, message: 'Invalid or missing password' };
  }

  if (payload.password !== payload.confirmPassword) {
    throw { statusCode: 400, message: 'Passwords do not match' };
  }
  // Mobile number optional validation
  if (payload.number && payload.number.trim() !== '') {
    const uaeRegex = /^(\+971|971)?-?\d{2}-?\d{7}$/;
    if (!uaeRegex.test(payload.number.trim())) {
      throw { statusCode: 400, message: 'Invalid UAE mobile number format' };
    }
  }

};


const validateLoginPayload = (payload) => {
  if (!isDefined(payload.email) || !isEmail(payload.email)) {
    throw { statusCode: 400, message: 'Invalid or missing email' };
  }
  if (!isDefined(payload.password) || !isString(payload.password)) {
    throw { statusCode: 400, message: 'Invalid or missing password' };
  }
};


module.exports = {
    validateRegisterPayload, validateLoginPayload
  };
  