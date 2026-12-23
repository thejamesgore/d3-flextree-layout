import tester from './tester.js';
import compareTests from './compare-tests.js';
import apiTests from './api-tests.js';
import layoutTests from './layout-tests.js';

const test = tester({
  verbose: false,
  failFast: true,
});

compareTests(test);
apiTests(test);
layoutTests(test);

test.done();
