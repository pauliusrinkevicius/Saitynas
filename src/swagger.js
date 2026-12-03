const fs = require('fs');
const path = require('path');
const YAML = require('yaml');

const specificationPath = path.join(__dirname, '..', 'api-spec.yaml');
const swaggerSpec = YAML.parse(fs.readFileSync(specificationPath, 'utf8'));

module.exports = swaggerSpec;
