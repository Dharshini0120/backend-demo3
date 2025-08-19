const nxPreset = require('@nx/jest/preset').default;

module.exports = {
  ...nxPreset,
  moduleNameMapping: {
    '^@app/db(.*)$': '<rootDir>/libs/db/src$1',
    '^@app/email(.*)$': '<rootDir>/libs/email/src$1',
    '^@app/error(.*)$': '<rootDir>/libs/error/src$1',
    '^@app/common(.*)$': '<rootDir>/libs/common/src$1',
    '^@app/config(.*)$': '<rootDir>/libs/config/src$1',
  },
};
