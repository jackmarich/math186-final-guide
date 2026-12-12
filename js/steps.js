// steps.js — the walkthrough, one step per study-guide bullet.
// Paper-only: every check is multiple choice, short hand arithmetic, or reading printed R output.
(function () {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const C = (s) => `<code>${esc(s)}</code>`;
  const R = (code, out) => `<div class="rblock"><div class="rlabel">R code</div><pre class="code">${esc(code)}</pre>${out ? `<div class="rlabel">Output</div><pre class="out">${esc(out)}</pre>` : ''}</div>`;
  const box = (kind, title, html) => `<div class="box ${kind}"><div class="box-h">${title}</div>${html}</div>`;
  const KEY = (h) => box('key', 'Key idea', h);
  const PAPER = (h) => box('paper', '✏️ On the paper exam', h);
  const TRAP = (h) => box('trap', '⚠️ Trap', h);
  const COURSE = (src, h) => box('course', `📘 From your course · ${src}`, h);
  const FIX = (h) => box('fix', '🛠 The answer key has this wrong', h);

  // residual-plot sketches for the diagnostics step
  function resid(kind) {
    const pts = [];
    let seed = kind === 'good' ? 3 : kind === 'fan' ? 7 : 11;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 - 0.5; };
    for (let i = 0; i < 28; i++) {
      const x = 10 + (i / 27) * 180;
      let y;
      if (kind === 'good') y = rnd() * 70;
      else if (kind === 'fan') y = rnd() * (8 + (i / 27) * 110);
      else { const u = (i / 27) * 2 - 1; y = (u * u - 0.36) * 70 + rnd() * 14; }
      pts.push([x, 50 - y * 0.6]);
    }
    return `<svg viewBox="0 0 200 100" class="mini" role="img" aria-label="residual plot"><line x1="5" y1="50" x2="195" y2="50" class="zero"/>${pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6"/>`).join('')}<text x="100" y="98" text-anchor="middle">fitted values</text></svg>`;
  }

  const UNITS = [
    { id: 'clt', name: 'Central Limit Theorem', src: 'HW 10 Q3 and Q4 · Labs 9 and 10', practice: 'clt-mean' },
    { id: 'ci', name: 'Confidence Intervals', src: 'HW 11 / HW 12 · Lab 11', practice: 'ci-z' },
    { id: 'ht', name: 'Hypothesis Testing', src: 'HW 12 Q2 and HW 13 · Lab 12', practice: 'ht-mean' },
    { id: 'reg', name: 'Regression and Correlation', src: 'HW 14 · Lab 13', practice: 'reg-line' },
  ];

  const STEPS = [
    // ====================== CLT ======================
    {
      id: 'clt-1', unit: 'clt', short: 'What the CLT says',
      guide: 'Understand the Central Limit Theorem and how the sample size affects the shape of a sampling distribution',
      practice: 'clt-mean',
      body: String.raw`
<p>Take a sample of size \(n\) and compute its mean \(\bar X\). Do it again and you get a different \(\bar X\). The <b>sampling distribution</b> is the distribution of all those possible \(\bar X\) values.</p>
${KEY(String.raw`<p><b>The CLT (her wording):</b> X can have <i>any</i> distribution, with mean \(\mu_X\) and SD \(\sigma_X\). If you draw random samples of size \(n\), then <b>as \(n\) increases</b>, \(\bar X\) tends to be approximately normal:</p>
\[\bar X \sim N\!\left(\mu_X,\ \frac{\sigma_X}{\sqrt n}\right)\]`)}
<h3>What a bigger \(n\) does</h3>
<table class="tbl"><tr><th></th><th>As \(n\) gets bigger…</th></tr>
<tr><td><b>Shape</b></td><td>more and more normal (bell-shaped), whatever the population looks like</td></tr>
<tr><td><b>Center</b></td><td>stays at \(\mu_X\), no change</td></tr>
<tr><td><b>Spread</b></td><td>shrinks: SD of \(\bar X\) is \(\sigma_X/\sqrt n\), called the <b>standard error</b></td></tr></table>
${COURSE('Lab 10, skewed population', String.raw`<p>Population: Exp(rate = 1/5), so \(\mu = 5\) and \(\sigma = 5\). It's strongly right-skewed.</p>
<ul><li>\(n = 5\): means still right-skewed, SD \(= 5/\sqrt5 \approx 2.24\)</li><li>\(n = 40\): means roughly bell-shaped, SD \(= 5/\sqrt{40} \approx 0.79\)</li></ul>
<p>Her answer: <i>"If the population distribution is skewed, we need a larger sample size for the normal approximation to work well."</i> A symmetric population (like Uniform) looks bell-shaped even with small \(n\).</p>`)}
${TRAP(String.raw`<p>The CLT is about the distribution of the <b>sample mean</b>, not the data. In Lab 9, ${C('hist(all_samples[, 1])')} (one sample) looks flat like the Uniform population. Only the histogram of the 1000 <b>sample means</b> is bell-shaped.</p>`)}
${PAPER(String.raw`<p>Square roots: quadruple \(n\) and the SE is cut in <b>half</b> (\(\sqrt4 = 2\)). Multiply \(n\) by 9 and the SE is cut to a third.</p>`)}`,
      checks: [
        { type: 'mc', q: 'As the sample size \\(n\\) increases, the sampling distribution of \\(\\bar X\\)…', choices: ['gets more normal, keeps the same center, and gets narrower', 'gets more normal and its center moves toward 0', 'keeps the population\'s shape but gets narrower', 'gets wider because there is more data'], answer: 0, why: 'Shape → normal, center stays \\(\\mu\\), spread \\(\\sigma/\\sqrt n\\) shrinks.' },
        { type: 'mc', q: 'The population is strongly right-skewed (exponential). Which sample size gives a sampling distribution of \\(\\bar X\\) closest to normal?', choices: ['n = 5', 'n = 10', 'n = 40', 'They all look the same'], answer: 2, why: 'Skewed populations need a larger n (Lab 10: n = 5 still skewed, n = 40 bell-shaped).' },
        { type: 'num', q: 'Population SD \\(\\sigma = 12\\), sample size \\(n = 36\\). What is the standard error \\(\\sigma/\\sqrt n\\)?', answer: 2, why: '\\(12/\\sqrt{36} = 12/6 = 2\\).' },
        { type: 'mc', q: 'If \\(n\\) goes from 25 to 100, the standard error…', choices: ['is cut to a quarter', 'is cut in half', 'doubles', 'stays the same'], answer: 1, why: '\\(n\\) × 4 → SE ÷ \\(\\sqrt4 = 2\\).' },
      ],
    },
    {
      id: 'clt-2', unit: 'clt', short: 'Sampling distributions',
      guide: 'Determine the sampling distribution for a sample mean or a sample proportion when given population parameters',
      practice: 'clt-prop',
      body: String.raw`
<p>"Determine the sampling distribution" means: write down <b>normal, its mean, and its SD</b>. There are two recipes.</p>
<h3>1. Sample mean</h3>
\[\bar X \sim N\!\left(\mu_X,\ \frac{\sigma_X}{\sqrt n}\right)\]
${COURSE('lecture gas prices', String.raw`<p>Gas prices: mean $4.59, SD $0.10, 16 stations. By the CLT, \(\bar X \sim N(4.59,\ 0.10/\sqrt{16}) = N(4.59,\ 0.025)\).</p>
<p><b>HW 10 Q3 (iPad app):</b> mean 8.2 min, SD 1 min, \(n = 60\). Then \(\mu_{\bar X} = 8.2\) and SE \(= 1/\sqrt{60}\), so \(\bar X \sim N(8.2,\ 1/\sqrt{60})\).</p>`)}
<h3>2. Sample proportion</h3>
\[\hat p \sim N\!\left(p,\ \sqrt{\frac{p(1-p)}{n}}\right) \quad\text{if } np \ge 10 \text{ and } n(1-p) \ge 10\]
${COURSE('HW 10 Q4 (charter school)', String.raw`<p>\(p = 0.49\), \(n = 500\). Check: \(np = 245 \ge 10\) and \(n(1-p) = 255 \ge 10\) ✓. So \(\hat p \sim N\!\left(0.49,\ \sqrt{0.49(0.51)/500}\right)\).</p>
<p>Lecture doctors: \(p = 0.35\), \(n = 300\), so 105 and 195, both ≥ 10.</p>`)}
<h3>Population facts you may need</h3>
<table class="tbl"><tr><th>Population</th><th>Mean</th><th>SD</th></tr>
<tr><td>Unif[A, B]</td><td>\((A+B)/2\)</td><td>\((B-A)/\sqrt{12}\)</td></tr>
<tr><td>Exp(λ)</td><td>\(1/\lambda\)</td><td>\(1/\lambda\)</td></tr>
<tr><td>Bern(p)</td><td>\(p\)</td><td>\(\sqrt{p(1-p)}\)</td></tr></table>
${TRAP(String.raw`<p>The reference sheet writes the mean version with the <b>variance</b>: \(\bar X \sim N(\mu_X, \sigma_X^2/n)\). Her lectures and R's ${C('pnorm')} use the <b>SD</b>. Always take the square root before using it: \(\sqrt{\sigma^2/n} = \sigma/\sqrt n\).</p>`)}
${PAPER(String.raw`<p>Write the full sentence: "By the CLT, \(\bar X \sim N(4.59,\ 0.10/\sqrt{16})\)." It's fine to leave \(\sqrt{\ }\) unsimplified. For proportions, show both checks with their numbers.</p>`)}`,
      checks: [
        { type: 'num', q: 'Gas prices: \\(\\mu = 4.59\\), \\(\\sigma = 0.10\\), \\(n = 16\\). What is the SD of \\(\\bar X\\)?', answer: 0.025, tol: 0.0005, why: '\\(0.10/\\sqrt{16} = 0.10/4 = 0.025\\).' },
        { type: 'num', q: '\\(p = 0.2\\), \\(n = 100\\). What is the SD of \\(\\hat p\\)? (Hint: \\(0.2 \\times 0.8 = 0.16\\))', answer: 0.04, tol: 0.0005, why: '\\(\\sqrt{0.16/100} = 0.4/10 = 0.04\\).' },
        { type: 'mc', q: '\\(p = 0.03\\), \\(n = 200\\). Can you use the normal approximation for \\(\\hat p\\)?', choices: ['Yes, because n is at least 30', 'No, because np = 6 is less than 10', 'Yes, because n(1 − p) = 194 is at least 10', 'No, because p is not 0.5'], answer: 1, why: 'Both counts must be at least 10; \\(200 \\times 0.03 = 6\\) fails.' },
        { type: 'mc', q: 'The reference sheet says \\(\\bar X \\sim N(\\mu_X, \\sigma_X^2/n)\\). With \\(\\sigma = 6\\) and \\(n = 9\\), what goes in R\'s <code>sd =</code> argument?', choices: ['4 (that is, 36/9)', '2 (that is, 6/3)', '6', '0.67 (that is, 6/9)'], answer: 1, why: 'R wants the SD: \\(\\sqrt{36/9} = 6/\\sqrt9 = 2\\). 36/9 = 4 is the variance.' },
        { type: 'mc', q: 'X ~ Unif[2, 3]. What is the mean of the sampling distribution of \\(\\bar X\\)?', choices: ['2.5', '0.2887', '1', '3'], answer: 0, why: '\\(\\mu_{\\bar X} = \\mu_X = (2+3)/2 = 2.5\\).' },
      ],
    },
    {
      id: 'clt-3', unit: 'clt', short: 'Probabilities and z-scores',
      guide: 'Calculate probabilities using the normal distribution and understand how to compute and interpret z-scores',
      practice: 'clt-mean',
      body: String.raw`
${KEY(String.raw`\[z = \frac{\bar x - \mu_X}{\sigma_X/\sqrt n}\]
<p>A z-score is how many <b>standard errors</b> the sample mean is from the population mean.</p>`)}
${COURSE('lecture gas prices', String.raw`<p>A sample mean of $4.63: \(z = (4.63 - 4.59)/(0.1/4) = 0.04/0.025 = 1.6\). <i>"The sample mean of $4.63 is 1.6 standard errors above the population mean."</i></p>`)}
<h3>Probabilities come from <code>pnorm</code></h3>
<table class="tbl"><tr><th>You want</th><th>R code (her style)</th></tr>
<tr><td>\(P(\bar X < a)\)</td><td>${C('pnorm(q = a, mean = mu, sd = sigma/sqrt(n))')}</td></tr>
<tr><td>\(P(\bar X > a)\)</td><td>${C('1 - pnorm(q = a, mean = mu, sd = sigma/sqrt(n))')}</td></tr>
<tr><td>\(P(a < \bar X < b)\)</td><td>${C('pnorm(q = b, ...) - pnorm(q = a, ...)')}</td></tr>
<tr><td>a percentile</td><td>${C('qnorm(p = 0.90, mean = mu, sd = sigma/sqrt(n))')}</td></tr></table>
${COURSE('HW 10 Q3(d)', R('pnorm(q = 8.5, mean = 8.2, sd = 1 / sqrt(60)) -\n  pnorm(q = 8, mean = 8.2, sd = 1 / sqrt(60))', '[1] 0.929264') + String.raw`<p>About 92.9% of samples of 60 users have a mean engagement time between 8 and 8.5 minutes.</p>`)}
${COURSE('HW 10 Q4(d)', String.raw`<p>\(z = (0.33 - 0.49)/\sqrt{0.49(0.51)/500} \approx -7.16\). The sample proportion is about 7 SDs <b>below</b> the population proportion. By the empirical rule (99.7% within 3 SDs), that's extremely unlikely.</p>`)}
${PAPER(String.raw`<p>You can't compute ${C('pnorm')} by hand. You'll either be <b>given the output</b> or asked to <b>write the code</b>. For a rough answer, use the empirical rule: 68% within 1 SE, 95% within 2, 99.7% within 3.</p>`)}`,
      checks: [
        { type: 'num', q: '\\(\\mu = 50\\), \\(\\sigma = 10\\), \\(n = 25\\), and \\(\\bar x = 54\\). What is z?', answer: 2, why: 'SE = \\(10/\\sqrt{25} = 2\\), so \\(z = (54-50)/2 = 2\\).' },
        { type: 'mc', q: 'Same setup. Which R code gives \\(P(\\bar X > 54)\\)?', choices: [C('pnorm(q = 54, mean = 50, sd = 10/sqrt(25))'), C('1 - pnorm(q = 54, mean = 50, sd = 10)'), C('1 - pnorm(q = 54, mean = 50, sd = 10/sqrt(25))'), C('qnorm(p = 54, mean = 50, sd = 10/sqrt(25))')], answer: 2, why: '"Greater than" → 1 − pnorm, and the sd is the SE \\(\\sigma/\\sqrt n\\), not \\(\\sigma\\).' },
        { type: 'mc', q: 'Using the empirical rule, \\(P(\\bar X > 54)\\) when z = 2 is about…', choices: ['2.5%', '5%', '16%', '47.5%'], answer: 0, why: '95% lies within ±2, so 5% lies outside, split evenly: 2.5% above.' },
        { type: 'mc', q: 'A z-score of −7 for a sample mean means…', choices: ['the sample mean is 7 units below μ', 'the sample mean is 7 standard errors below μ, which is extremely unlikely if μ is right', 'there is a 7% chance of this sample mean', 'the population SD is 7'], answer: 1, why: 'z counts standard errors. Beyond 3 is already very rare.' },
      ],
    },
    {
      id: 'clt-4', unit: 'clt', short: 'Reading simulation code',
      guide: 'Read and interpret R code used to simulate sampling experiments and calculate normal probabilities (e.g. pnorm(), qnorm())',
      practice: 'clt-sim',
      body: String.raw`
<h3>The d / p / q / r letters (Lab 9)</h3>
<table class="tbl"><tr><th>Letter</th><th>Gives</th><th>Example</th></tr>
<tr><td>d</td><td>pmf or pdf</td><td>${C('dbinom()')}</td></tr>
<tr><td>p</td><td>cumulative probability (area to the left)</td><td>${C('pnorm()')}</td></tr>
<tr><td>q</td><td>quantile (the value for a given probability)</td><td>${C('qnorm()')}</td></tr>
<tr><td>r</td><td>random numbers</td><td>${C('runif()')}, ${C('rexp()')}, ${C('rbinom()')}</td></tr></table>
${KEY(String.raw`<p>${C('pnorm(q = value)')} → a <b>probability</b>. ${C('qnorm(p = probability)')} → a <b>value</b>. "Top 2%" means the 98th percentile: ${C('qnorm(p = 0.98, ...)')}.</p>`)}
${COURSE('Lab 9, the CLT simulation', R(`set.seed(186)
sample_size <- 40

## draw 1000 samples
all_samples <- replicate(n = 1000, expr = runif(n = sample_size, min = 2, max = 3))

## for each column, calculate its mean
all_sample_means <- colMeans(all_samples)

mean(all_sample_means)
sd(all_sample_means)

## theoretical sd
1 / sqrt(12) / sqrt(sample_size)`, `[1] 2.499318
[1] 0.04408677
[1] 0.04564355`) + String.raw`<ul>
<li>${C('replicate')} makes a matrix: <b>each column is one sample</b> of 40 values, so 40 rows and 1000 columns.</li>
<li>${C('colMeans')} gives <b>1000 sample means</b>, one per column.</li>
<li>Their mean ≈ \(\mu = 2.5\). Their SD ≈ \(\sigma/\sqrt n = (1/\sqrt{12})/\sqrt{40} \approx 0.0456\).</li></ul>`)}
${COURSE('Lab 10, proportion version', R(`all_samples <- replicate(2000, expr = rbinom(n = sample_size, size = 1, prob = 0.4))
all_sample_means <- colMeans(all_samples)
mean(all_sample_means)    # close to p = 0.4
sd(all_sample_means)
sqrt(0.4 * (1 - 0.4) / sample_size)   # theoretical, sample_size = 160`, `[1] 0.4008719
[1] 0.03820674
[1] 0.03872983`) + String.raw`<p>${C('rbinom(n = ..., size = 1, prob = 0.4)')} makes 0/1 (Bernoulli) values, so each column mean is a sample proportion \(\hat p\).</p>`)}
${TRAP(String.raw`<p>In \(\sigma/\sqrt n\), \(n\) is the <b>sample size</b> (40), not the number of repetitions (1000). More repetitions only make the simulation more accurate.</p>`)}`,
      checks: [
        { type: 'mc', q: 'In <code>replicate(n = 1000, expr = runif(n = 40, min = 2, max = 3))</code>, each column holds…', choices: ['one sample of 40 values', 'one sample mean', 'all 1000 values of one observation', 'the population'], answer: 0, why: 'Columns = samples, rows = sample size.' },
        { type: 'num', q: 'How many numbers does <code>colMeans(all_samples)</code> return in that code?', answer: 1000, tol: 0, why: 'One mean per column, and there are 1000 columns.' },
        { type: 'mc', q: '<code>sd(all_sample_means)</code> should be close to…', choices: [C('1 / sqrt(12)'), C('1 / sqrt(12) / sqrt(1000)'), C('1 / sqrt(12) / sqrt(40)'), C('2.5 / sqrt(40)')], answer: 2, why: 'SE = \\(\\sigma/\\sqrt n\\) with \\(\\sigma = 1/\\sqrt{12}\\) and n = 40 (the sample size).' },
        { type: 'mc', q: 'HW 10 Q3(c): which code finds the 90th percentile of \\(\\bar X\\) (μ = 8.2, σ = 1, n = 60)?', choices: [C('pnorm(q = 0.9, mean = 8.2, sd = 1 / sqrt(60))'), C('qnorm(p = 0.9, mean = 8.2, sd = 1 / sqrt(60))'), C('qnorm(p = 0.9, mean = 8.2, sd = 1)'), C('qnorm(p = 0.1, mean = 8.2, sd = 1 / sqrt(60))')], answer: 1, why: 'A percentile is a value, so use qnorm with p = 0.9, and the sd is the SE.' },
        { type: 'mc', q: 'HW 10 Q2: IQ ~ N(100, 15). The minimum IQ for the top 2% is…', choices: [C('qnorm(p = .02, mean = 100, sd = 15)'), C('1 - pnorm(q = .98, mean = 100, sd = 15)'), C('qnorm(p = .98, mean = 100, sd = 15)'), C('pnorm(q = 98, mean = 100, sd = 15)')], answer: 2, why: 'Top 2% starts at the 98th percentile.' },
      ],
    },

    // ====================== CI ======================
    {
      id: 'ci-1', unit: 'ci', short: 'Point estimates and why CIs',
      guide: 'Define a point estimate and explain why confidence intervals are necessary to account for sampling variability',
      practice: 'ci-meaning',
      body: String.raw`
${KEY(String.raw`<p>A <b>point estimate</b> is one number from the sample used to estimate a parameter: \(\bar x\) for \(\mu\), \(\hat p\) for \(p\).</p>
<p><b>Why CIs (HW 11):</b> <i>"A point estimate varies from sample to sample, and it may not be exactly equal to the true parameter. As a result, we often prefer an interval estimate, which provide a range of plausible values."</i></p>`)}
\[\text{CI} = \text{point estimate} \pm \text{margin of error}\]
<h3>Reading an interval backwards</h3>
\[\text{point estimate} = \frac{L + U}{2} \qquad \text{margin of error} = \frac{U - L}{2}\]
${COURSE('lecture', String.raw`<p>Exam scores, 90% CI (67.18, 68.82): point estimate \(= 68\), margin of error \(= 0.82\).</p>
<p>Poll: <i>"40% of the vote ± 3 percentage points"</i>: \(\hat p = 0.40\), MOE \(= 0.03\), CI \([0.37, 0.43]\).</p>`)}
${PAPER('<p>Midpoint and half-width questions are easy points with no calculator. Write percentages as decimals: 45% ± 2 points → 0.45 ± 0.02.</p>')}`,
      checks: [
        { type: 'num', q: 'A CI is (67.18, 68.82). What is the point estimate?', answer: 68, tol: 0.001, why: '(67.18 + 68.82)/2 = 136/2 = 68.' },
        { type: 'num', q: 'Same CI. What is the margin of error?', answer: 0.82, tol: 0.001, why: '(68.82 − 67.18)/2 = 1.64/2 = 0.82.' },
        { type: 'num', q: 'A poll reports 45% ± 2 points. Lower bound, as a decimal?', answer: 0.43, tol: 0.0001, why: '0.45 − 0.02 = 0.43.' },
        { type: 'num', q: '320 of 400 drivers always buckle up. Point estimate of p?', answer: 0.8, tol: 0.0001, why: '\\(\\hat p = 320/400 = 0.8\\).' },
        { type: 'mc', q: 'Why use an interval instead of just the point estimate?', choices: ['The point estimate is always wrong', 'The point estimate changes from sample to sample, so we give a range of plausible values', 'Intervals are easier to compute', 'Because the population is not normal'], answer: 1, why: 'Sampling variability: different samples give different estimates.' },
      ],
    },
    {
      id: 'ci-2', unit: 'ci', short: 'When to use t',
      guide: 'Understand when and how to use a t-distribution',
      practice: 'ci-t',
      body: String.raw`
<table class="tbl"><tr><th>Situation</th><th>Use</th><th>Critical value</th></tr>
<tr><td>Mean, \(\sigma\) (population SD) <b>known</b></td><td>z</td><td>${C('qnorm(p = 1 - alpha/2)')}</td></tr>
<tr><td>Mean, \(\sigma\) <b>unknown</b>: only \(s\) or raw data</td><td><b>t, df = n − 1</b></td><td>${C('qt(p = 1 - alpha/2, df = n - 1)')}</td></tr>
<tr><td>Proportion</td><td>z (always)</td><td>${C('qnorm(p = 1 - alpha/2)')}</td></tr></table>
${COURSE('HW 11 Q2(c) and Q3(c)', String.raw`<p>Q2 (tax forms, known SD 7): <i>"We should use the normal distribution … because the population is normal and its population variance is known."</i></p>
<p>Q3 (training wheels, sample SD 3): <i>"We should use the Student's t distribution … because the population is approximately normal. Moreover, the population variance is unknown."</i></p>`)}
<h3>t-distribution facts</h3>
<ul><li>Centered at 0 and symmetric, like z.</li><li><b>Thicker tails</b>, so the critical values are bigger than z (more uncertainty from using \(s\)).</li><li>As df grows, t approaches the standard normal.</li><li>df \(= n - 1\) comes from computing \(s\): only \(n-1\) deviations can vary freely.</li></ul>
${COURSE('Lab 10 function', R(`cv_calc <- function(conf.lvl, n) {
  alpha <- 1 - conf.lvl
  crit_val <- qt(p = 1 - alpha / 2, df = n - 1)
  c(-crit_val, crit_val)
}
cv_calc(conf.lvl = 0.95, n = 20)`, '[1] -2.093024  2.093024'))}
${TRAP(String.raw`<p>Read the wording: "<b>population</b> SD" = \(\sigma\) → z. "<b>sample</b> SD" or raw data = \(s\) → t. Mixing them up is the most common lost point.</p>`)}`,
      checks: [
        { type: 'mc', q: '34 children used training wheels for a mean of 6 months, <b>sample</b> SD 3 months, population normal. Which distribution?', choices: ['Standard normal (z)', 't with 33 df', 't with 34 df', 'Binomial'], answer: 1, why: 'σ unknown → t, df = n − 1 = 33.' },
        { type: 'mc', q: 'Tax forms: n = 100, mean 23.6 hours, <b>known population SD</b> 7 hours. Which distribution?', choices: ['Standard normal (z)', 't with 99 df', 'Binomial', 'Exponential'], answer: 0, why: 'σ is known → z.' },
        { type: 'mc', q: 'Which code gives the critical value for a 95% t-interval with n = 15?', choices: [C('qt(p = 1 - 0.05/2, df = 15)'), C('qt(p = 1 - 0.05/2, df = 14)'), C('qt(p = 0.05/2, df = 14)'), C('qnorm(p = 1 - 0.05/2)')], answer: 1, why: 'p = 1 − α/2 = 0.975 and df = n − 1 = 14.' },
        { type: 'mc', q: 'Compared with \\(z_{0.025} = 1.96\\), the t critical value with 14 df is…', choices: ['larger', 'smaller', 'the same', 'negative'], answer: 0, why: 'Thicker tails → bigger critical value (it\'s 2.145).' },
        { type: 'mc', q: 'A 90% CI for a <b>proportion</b> uses…', choices: ['t with n − 1 df', 'z', 't with n − 2 df', 'binomial'], answer: 1, why: 'Proportions always use z.' },
      ],
    },
    {
      id: 'ci-3', unit: 'ci', short: 'Building a CI',
      guide: 'Construct a confidence interval based on a given scenario',
      practice: 'ci-z',
      body: String.raw`
<p><b>Her procedure:</b> (1) point estimate, (2) critical value for the confidence level, (3) margin of error, (4) the interval, (5) an interpretation sentence.</p>
<table class="tbl"><tr><th></th><th>Interval (reference sheet)</th></tr>
<tr><td>Mean, σ known</td><td>\(\bar x \pm z_{\alpha/2}\,\sigma/\sqrt n\)</td></tr>
<tr><td>Mean, σ unknown</td><td>\(\bar x \pm t_{\alpha/2,\,n-1}\,s/\sqrt n\)</td></tr>
<tr><td>Proportion</td><td>\(\hat p \pm z_{\alpha/2}\sqrt{\hat p(1-\hat p)/n}\)</td></tr></table>
<p>Confidence level → α: 90% → 0.10, 95% → 0.05, 98% → 0.02, 99% → 0.01. The critical value uses \(1 - \alpha/2\).</p>
${COURSE('lecture exam scores (hand-friendly)', String.raw`<p>\(\bar x = 68\), \(\sigma = 3\), \(n = 36\), 90%:</p>` + R(`crit_val <- qnorm(p = 1 - 0.1/2)
crit_val
moe <- crit_val * 3 / sqrt(36)
c(68 - moe, 68 + moe)`, `[1] 1.644854
[1] 67.17757 68.82243`) + String.raw`<p>By hand: SE \(= 3/6 = 0.5\), MOE \(= 1.645 \times 0.5 = 0.8225\), CI \(= 68 \pm 0.82\).</p>`)}
${COURSE('HW 12 Q1 (seat belts)', String.raw`<p>400 drivers, 320 always buckle up, 95%. \(\hat p = 0.8\); check 320 ≥ 10 and 80 ≥ 10. SE \(= \sqrt{0.8(0.2)/400} = \sqrt{0.0004} = 0.02\). MOE \(= 1.96 \times 0.02 = 0.0392\). CI \(= (0.7608,\ 0.8392)\).</p>`)}
${COURSE('HW 11 Q3 (t-interval)', R(`xbar <- 6
crit_val <- qt(p = 1 - 0.1/2, df = 33)
moe <- crit_val * 3 / sqrt(34)
c(xbar - moe, xbar + moe)`, '[1] 5.129288 6.870712'))}
<h3>Sample size for a target margin \(b\) (σ known)</h3>
\[n = \frac{z_{\alpha/2}^2\,\sigma^2}{b^2} \quad\text{then always round UP}\]
${COURSE('HW 11 Q1', R('(qnorm(p = 1 - 0.05/2) * 3)^2', '[1] 34.57313') + '<p>"Rounding up, n = 35."</p>')}
${PAPER(String.raw`<p>The critical value will be <b>given</b> (or you write the ${C('qnorm')}/${C('qt')} code). Show the formula, then the numbers plugged in, then the interval. Lower bound = estimate − MOE, so it's always the smaller number.</p>`)}`,
      checks: [
        { type: 'num', q: '\\(\\bar x = 68\\), \\(\\sigma = 3\\), \\(n = 36\\), and you\'re given \\(z_{0.05} = 1.645\\). Margin of error?', answer: 0.8225, tol: 0.001, why: '1.645 × 3/6 = 1.645 × 0.5 = 0.8225.' },
        { type: 'num', q: 'Seat belts: \\(\\hat p = 0.8\\), \\(n = 400\\). Standard error \\(\\sqrt{\\hat p(1-\\hat p)/n}\\)?', answer: 0.02, tol: 0.0002, why: '0.8 × 0.2 = 0.16; 0.16/400 = 0.0004; √0.0004 = 0.02.' },
        { type: 'num', q: 'With \\(z_{0.025} = 1.96\\), what is the 95% margin of error for the seat belts?', answer: 0.0392, tol: 0.0002, why: '1.96 × 0.02 = 0.0392.' },
        { type: 'num', q: 't-interval: \\(n = 16\\), \\(\\bar x = 20\\), \\(s = 8\\), 95%. You\'re given <code>qt(0.975, df = 15)</code> = 2.131. Upper bound?', answer: 24.262, tol: 0.005, why: 'SE = 8/√16 = 2; MOE = 2.131 × 2 = 4.262; 20 + 4.262 = 24.262.' },
        { type: 'num', q: 'Sample size: \\(z = 1.96\\), \\(\\sigma = 10\\), target margin \\(b = 2\\). Smallest n? (Hint: \\(1.96 \\times 10 / 2 = 9.8\\), and \\(9.8^2 = 96.04\\))', answer: 97, tol: 0, why: 'n = 96.04 → always round up to 97.' },
      ],
    },
    {
      id: 'ci-4', unit: 'ci', short: 'What changes the width',
      guide: 'Identify the factors that impact the width / margin of error of a interval',
      practice: 'ci-meaning',
      body: String.raw`
\[\text{MOE} = (\text{critical value}) \times \frac{\sigma}{\sqrt n}\]
<table class="tbl"><tr><th>Change</th><th>Margin of error / width</th><th>Why</th></tr>
<tr><td>Higher confidence (smaller α)</td><td><b>wider</b></td><td>bigger critical value</td></tr>
<tr><td>Larger σ (more variable population)</td><td><b>wider</b></td><td>bigger SE</td></tr>
<tr><td>Larger n</td><td><b>narrower</b></td><td>\(\sqrt n\) in the denominator</td></tr></table>
${COURSE('lecture SAR cell phones', String.raw`<p>σ from 0.337 to 0.5 → MOE <b>increases</b>. n from 30 to 50 → MOE <b>decreases</b>. Smaller α → MOE <b>increases</b>.</p>
<p><b>HW 11 Q3(f):</b> <i>"The 98% confidence interval is wider because a smaller α corresponds to a larger critical value."</i></p>
<p><b>HW 11 Q2(f):</b> to raise confidence and keep the same MOE, <i>"the only way … is to increase the sample size."</i></p>`)}
${KEY(String.raw`<p>More confidence costs precision. To halve the MOE you need <b>4 times</b> the sample size.</p>`)}`,
      checks: [
        { type: 'mc', q: 'The population SD goes from 0.337 to 0.5 (same n and confidence). The margin of error…', choices: ['increases', 'decreases', 'stays the same'], answer: 0, why: 'Bigger σ → bigger SE → bigger MOE.' },
        { type: 'mc', q: 'Going from a 98% interval to a 90% interval (same data) makes it…', choices: ['wider', 'narrower', 'the same'], answer: 1, why: 'Lower confidence → smaller critical value → narrower.' },
        { type: 'num', q: 'A poll has MOE 0.02. With 4 times as many people, the MOE is about…', answer: 0.01, tol: 0.0001, why: 'n × 4 → MOE ÷ 2.' },
        { type: 'mc', q: 'You want higher confidence but the same margin of error. You must…', choices: ['decrease n', 'increase n', 'increase α', 'use t instead of z'], answer: 1, why: 'HW 11 Q2(f): only a bigger sample offsets the bigger critical value.' },
      ],
    },
    {
      id: 'ci-5', unit: 'ci', short: 'Interpreting a CI',
      guide: 'Correctly interpret a confidence interval',
      practice: 'ci-meaning',
      body: String.raw`
${KEY(String.raw`<p><b>Her template:</b> <i>"We are 100(1 − α)% confident that the population parameter lies between L and U."</i></p>
<p>HW 11 Q2: "We are 90% confident that the true population mean time to complete the tax forms is between 22.45 and 24.75 hours."</p>`)}
<h3>What "95% confident" means</h3>
<p>If we repeated the sampling many times, about 95% of the intervals would capture the true parameter. Any one interval either contains it or doesn't. We just don't know which.</p>
${COURSE('Lab 11 coverage simulation', R(`for (i in 1:1000) {
  smpl <- rnorm(n = n, mean = 2, sd = 3)
  smpl_mean <- mean(smpl)
  L <- smpl_mean - moe
  U <- smpl_mean + moe
  out[, i] <- L <= 2 & U >= 2
}
mean(out)`, '[1] 0.958') + '<p>95.8% of the 1000 intervals (95% z-intervals) contained the true mean 2. That is what 95% confidence means.</p>')}
<h3>Judging a claimed value</h3>
<p>Inside the interval → a reasonable estimate. Outside → not a reasonable estimate.</p>
${COURSE('lecture exam scores', '<p>The 90% CI (67.18, 68.82) does not contain 70, so 70 is not a reasonable estimate of this cohort\'s mean.</p>')}
${TRAP(String.raw`<p>Wrong: "95% chance that \(\bar x\) is in the interval" (\(\bar x\) is the center, always in it), "95% of the data are in the interval", or "95% chance μ is in <i>this</i> interval". Also: she sometimes writes "95% confidence that…". Write <b>confident</b>.</p>`)}`,
      checks: [
        { type: 'mc', q: 'A 95% CI for mean SAR is (0.88, 1.17). Which is correct?', choices: ['There is a 95% chance the sample mean is between 0.88 and 1.17', 'We are 95% confident that the true mean SAR of all cell phone models is between 0.88 and 1.17', '95% of cell phones have SAR between 0.88 and 1.17', 'The true mean is definitely between 0.88 and 1.17'], answer: 1, why: 'Confidence is about the population parameter, in context.' },
        { type: 'mc', q: 'In Lab 11, <code>mean(out)</code> printed 0.958. This means…', choices: ['95.8% of the sample means equal 2', '95.8% of the 1000 intervals contained the true mean', 'the true mean is 0.958', 'the interval is 95.8% wide'], answer: 1, why: 'out is TRUE/FALSE for "this interval captured μ = 2", so its mean is the coverage rate.' },
        { type: 'mc', q: 'A cohort\'s 90% CI is (67.18, 68.82). Is 70 a reasonable value for the cohort mean?', choices: ['Yes, it is close', 'No, 70 is outside the interval', 'Yes, because 90% is not 100%', 'We can\'t tell without the SD'], answer: 1, why: 'Values outside the CI are not reasonable estimates.' },
      ],
    },

    // ====================== HT ======================
    {
      id: 'ht-1', unit: 'ht', short: 'The five steps',
      guide: 'Outline and execute the five steps of a formal hypothesis testing',
      practice: 'ht-mean',
      body: String.raw`
${KEY(String.raw`<ol class="steps5"><li><b>Formulate hypotheses:</b> \(H_0\) (with =) and \(H_a\) (≠, &lt;, or &gt;; <b>never</b> =).</li>
<li><b>Check assumptions</b> (list them).</li>
<li><b>Compute the test statistic:</b> formula, numbers, value.</li>
<li><b>Compute the p-value:</b> the tail comes from \(H_a\).</li>
<li><b>Conclusion:</b> decision (compare p to α) <b>and</b> a sentence in context.</li></ol>
<p>Her email: a conclusion alone loses points. Write all five steps.</p>`)}
<h3>Which test? (reference sheet)</h3>
<table class="tbl"><tr><th>Test</th><th>Statistic</th><th>Distribution</th></tr>
<tr><td>One mean, σ known</td><td>\(z = \frac{\bar x - \mu_0}{\sigma/\sqrt n}\)</td><td>N(0, 1)</td></tr>
<tr><td>One mean, σ unknown</td><td>\(t = \frac{\bar x - \mu_0}{s/\sqrt n}\)</td><td>t, n − 1</td></tr>
<tr><td>One proportion</td><td>\(z = \frac{\hat p - p_0}{\sqrt{p_0(1-p_0)/n}}\)</td><td>N(0, 1)</td></tr>
<tr><td>Two means (Welch)</td><td>\(t = \frac{\bar x_1 - \bar x_2}{\sqrt{s_1^2/n_1 + s_2^2/n_2}}\)</td><td>t, Welch df</td></tr>
<tr><td>Paired</td><td>\(t = \frac{\bar x_d - 0}{s_d/\sqrt n}\)</td><td>t, n − 1 (n = pairs)</td></tr>
<tr><td>Two proportions</td><td>\(z = \frac{\hat p_A - \hat p_B}{\sqrt{p_c(1-p_c)(1/n_A + 1/n_B)}}\)</td><td>N(0, 1)</td></tr></table>
<h3>p-value from \(H_a\)</h3>
<table class="tbl"><tr><th>\(H_a\)</th><th>z</th><th>t</th></tr>
<tr><td>&gt;</td><td>${C('1 - pnorm(z)')}</td><td>${C('1 - pt(t, df)')}</td></tr>
<tr><td>&lt;</td><td>${C('pnorm(z)')}</td><td>${C('pt(t, df)')}</td></tr>
<tr><td>≠</td><td>${C('2 * (1 - pnorm(abs(z)))')}</td><td>${C('2 * (1 - pt(abs(t), df))')}</td></tr></table>
${COURSE('lecture brides, all five steps (hand-friendly)', String.raw`<p>100 first-time brides, 53 younger than their grooms. Does the percentage differ from 50%? α = 0.01.</p>
<ol><li>\(H_0: p = 0.5\) vs \(H_a: p \ne 0.5\)</li>
<li>Independent trials, success/failure; \(np_0 = 50 \ge 10\), \(n(1-p_0) = 50 \ge 10\).</li>
<li>\(z = \dfrac{0.53 - 0.5}{\sqrt{0.5(0.5)/100}} = \dfrac{0.03}{0.05} = 0.6\)</li>
<li>${C('2 * (1 - pnorm(abs(0.6)))')} = 0.5485</li>
<li>Since α = 0.01 &lt; p-value, do not reject \(H_0\). At the 1% level of significance, the sample data do not show sufficient evidence that the percentage of first-time brides who are younger than their grooms is different from 50%.</li></ol>`)}
${PAPER('<p>Step 4 is the one you can\'t do by hand: write the probability statement (e.g. P(Z ≥ |z|)) and the R code, or use the given output. Everything else is doable on paper.</p>')}`,
      checks: [
        { type: 'mc', q: '"Test whether the percentage <b>differs</b> from 50%." Which hypotheses?', choices: ['H₀: p = 0.5 vs Hₐ: p > 0.5', 'H₀: p = 0.5 vs Hₐ: p ≠ 0.5', 'H₀: p ≠ 0.5 vs Hₐ: p = 0.5', 'H₀: p̂ = 0.5 vs Hₐ: p̂ ≠ 0.5'], answer: 1, why: '"Differs" → ≠. Hypotheses are about the parameter p, never p̂.' },
        { type: 'num', q: '100 people, 60 successes, \\(p_0 = 0.5\\). Test statistic z? (SE = \\(\\sqrt{0.25/100} = 0.05\\))', answer: 2, why: '(0.60 − 0.50)/0.05 = 2.' },
        { type: 'mc', q: 'For that test with \\(H_a: p \\ne 0.5\\), which code gives the p-value?', choices: [C('1 - pnorm(2)'), C('pnorm(2)'), C('2 * (1 - pnorm(abs(2)))'), C('2 * pnorm(2)')], answer: 2, why: 'Two-sided → double the tail beyond |z|. (It equals 0.0455.)' },
        { type: 'num', q: 'One-sample t: \\(\\mu_0 = 100\\), \\(\\bar x = 106\\), \\(s = 12\\), \\(n = 16\\). Test statistic t?', answer: 2, why: 'SE = 12/√16 = 3; t = (106 − 100)/3 = 2. df = 15.' },
        { type: 'mc', q: 'Which step is "compare the p-value to α and write a sentence in context"?', choices: ['Step 2', 'Step 3', 'Step 4', 'Step 5'], answer: 3, why: 'Step 5: decision plus conclusion in context.' },
      ],
    },
    {
      id: 'ht-2', unit: 'ht', short: 'Decision and conclusion',
      guide: 'Correctly decide whether to reject or fail to reject the null hypothesis and write a clear conclusion in context.',
      practice: 'ht-mean',
      body: String.raw`
${KEY(String.raw`<p><b>p-value &lt; α → reject \(H_0\).</b> &nbsp; <b>p-value ≥ α → do not reject \(H_0\).</b></p>
<p><b>Template:</b> "Since α [&gt; / &lt;] p-value, [reject / do not reject] \(H_0\). At the [α]% level of significance, from the sample data, there [is / is not] sufficient evidence to conclude that [\(H_a\) in words, in context]."</p>`)}
${TRAP(String.raw`<p>Never "accept \(H_0\)" and never "proves \(H_0\) is true". Failing to reject only means not enough evidence for \(H_a\). The sentence is always about \(H_a\).</p>`)}
${COURSE('HW 12 Q2 tires (corrected)', String.raw`<p>Claim: the deluxe tire averages <b>at least</b> 50,000 miles. σ = 8,000, n = 28, \(\bar x\) = 46,500, α = 0.05. Is the data inconsistent with the claim?</p>
<ol><li>\(H_0: \mu = 50000\) vs \(H_a: \mu &lt; 50000\)</li>
<li>Population normal; σ known → z.</li>
<li>\(z = (46500 - 50000)/(8000/\sqrt{28}) = -2.315\)</li>
<li>Left tail: ${C('pnorm(q = tst.stat1)')} = 0.0103</li>
<li>Since α = 0.05 &gt; 0.0103, reject \(H_0\). At the 5% level of significance, there is sufficient evidence that the mean tire life is less than 50,000 miles.</li></ol>`)}
${FIX('<p><b>HW 12 Q2:</b> the key used Hₐ: μ &gt; 50000 and got p = 0.9897. The claim "at least 50,000" is the null, and the data question points <b>down</b>, so Hₐ is μ &lt; 50000.</p><p><b>HW 13 Q4 (textbooks):</b> "Is sociology lower?" means Hₐ: μ₁ &lt; μ₂. The p-value is 0.00668 &lt; α = 0.01, so <b>reject</b>. The key says "do not reject", which is wrong.</p>')}
${COURSE('HW 13 Q3 (cholesterol, paired)', String.raw`<p>t = 1.173913, p-value = 0.1352787, α = 0.05. "Since α &lt; p-value, do not reject \(H_0\). At a 5% level of significance, from the sample data, there is not sufficient evidence to conclude that their cholesterol levels were significantly lowered at 12 weeks."</p>`)}`,
      checks: [
        { type: 'mc', q: 'p-value = 0.0103 and α = 0.05. Decision?', choices: ['Reject H₀', 'Do not reject H₀', 'Accept H₀'], answer: 0, why: '0.0103 < 0.05.' },
        { type: 'mc', q: 'p-value = 0.5485 and α = 0.01. Which conclusion is correct?', choices: ['We accept H₀: the percentage is 50%', 'There is not sufficient evidence that the percentage differs from 50%', 'There is sufficient evidence that the percentage differs from 50%', 'The sample proves H₀ is true'], answer: 1, why: 'Fail to reject → "not sufficient evidence for Hₐ". Never accept or prove H₀.' },
        { type: 'mc', q: 'A company claims its tires last <b>at least</b> 50,000 miles. You test whether the data contradict the claim. Hₐ?', choices: ['μ > 50000', 'μ < 50000', 'μ ≠ 50000', 'μ ≥ 50000'], answer: 1, why: 'Evidence against "at least 50,000" would be a mean lower than 50,000.' },
        { type: 'mc', q: 'Textbooks: Hₐ μ₁ < μ₂, p-value = 0.0067, α = 0.01. Decision?', choices: ['Reject H₀', 'Do not reject H₀'], answer: 0, why: '0.0067 < 0.01. (The HW 13 key got this wrong.)' },
      ],
    },
    {
      id: 'ht-3', unit: 'ht', short: 'Tests in R',
      guide: 'Use R code to run hypothesis tests and verify manual calculations using R.',
      practice: 'ht-output',
      body: String.raw`
<p>Lab 12: R has two functions for all of these. ${C('t.test()')} for means (one sample, two samples, paired) and ${C('prop.test()')} for proportions.</p>
<table class="tbl"><tr><th>Argument</th><th>Meaning</th></tr>
<tr><td>${C('mu')}</td><td>the null value</td></tr>
<tr><td>${C('alternative')}</td><td>"two.sided", "less", or "greater" (matches \(H_a\))</td></tr>
<tr><td>${C('conf.level')}</td><td>\(1 - \alpha\)</td></tr>
<tr><td>${C('paired = TRUE')}</td><td>same subjects measured twice</td></tr>
<tr><td>${C('correct = F')}</td><td>prop.test: no continuity correction (always in this class)</td></tr></table>
${COURSE('Lab 12, paired shot-put', R(`t.test(x = dominant, y = weaker, mu = 0,
       alternative = "greater", conf.level = 0.99, paired = TRUE)`, `	Paired t-test

data:  dominant and weaker
t = 2.1844, df = 6, p-value = 0.03581
alternative hypothesis: true mean difference is greater than 0
99 percent confidence interval:
 -1.629319       Inf
sample estimates:
mean difference
       3.714286`) + '<p>Read off: t = 2.1844, df = 6 (7 pairs), p = 0.03581. At α = 0.01 (from conf.level = 0.99), do not reject.</p>')}
${COURSE('lecture brides with prop.test', R(`prop.test(x = 53, n = 100,
          alternative = "two.sided", conf.level = 0.99, correct = F)`, `	1-sample proportions test without continuity correction

data:  53 out of 100, null probability 0.5
X-squared = 0.36, df = 1, p-value = 0.5485`) + String.raw`<p>prop.test prints X-squared = \(z^2\) (\(0.6^2 = 0.36\)). The p-value is the same as the hand z-test. That's how you <b>verify</b> a manual calculation.</p>`)}
${COURSE('the manual version (her style)', R(`tst.stat <- (.53 - .50) / sqrt(0.5 * 0.5 / 100)
tst.stat
2 * (1 - pnorm(abs(tst.stat)))`, `[1] 0.6
[1] 0.5485062`))}
<h3>Which test? (Lab 12)</h3>
<ul><li>One numerical variable → one-sample t</li><li>One categorical variable (2 levels) → one-proportion z</li><li>One categorical (2 levels) + one numerical → two-sample t</li><li>Two categorical variables (2 levels each) → two-proportion z</li><li>Same subjects measured twice → paired t</li></ul>`,
      checks: [
        { type: 'mc', q: 'From the paired output above (t = 2.1844, df = 6, p-value = 0.03581), what is the decision at α = 0.01?', choices: ['Reject H₀', 'Do not reject H₀'], answer: 1, why: '0.03581 > 0.01.' },
        { type: 'num', q: 'That paired test has df = 6. How many pairs (students) were there?', answer: 7, tol: 0, why: 'df = n − 1, where n is the number of pairs.' },
        { type: 'mc', q: 'prop.test printed X-squared = 0.36. The hand z-statistic was…', choices: ['0.36', '0.6 (because 0.6² = 0.36)', '0.13', '0.06'], answer: 1, why: 'X-squared = z².' },
        { type: 'mc', q: 'Hₐ: μ_d > 0. Which argument goes in t.test?', choices: [C('alternative = "less"'), C('alternative = "greater"'), C('alternative = "two.sided"'), C('mu = "greater"')], answer: 1, why: 'alternative matches the direction of Hₐ.' },
        { type: 'mc', q: 'Welch two-sample test at α = 0.10. Which call?', choices: [C('t.test(x = a, y = b, conf.level = 0.10)'), C('t.test(x = a, y = b, conf.level = 0.9, paired = FALSE)'), C('t.test(x = a, y = b, conf.level = 0.9, paired = TRUE)'), C('prop.test(x = a, y = b, conf.level = 0.9)')], answer: 1, why: 'conf.level = 1 − α = 0.9, independent groups → paired = FALSE.' },
      ],
    },
    {
      id: 'ht-4', unit: 'ht', short: 'Tests and CIs together',
      guide: 'Explain the relationship between hypothesis tests and confidence intervals when making decisions',
      practice: 'ht-output',
      body: String.raw`
${KEY(String.raw`<p>A two-sided test at level α matches the \(100(1-\alpha)\%\) CI:</p>
<ul><li>CI <b>contains</b> the null value → the null value is reasonable → <b>do not reject</b> \(H_0\).</li>
<li>CI <b>does not contain</b> the null value → <b>reject</b> \(H_0\).</li></ul>
<p>Match them: α = 0.05 ↔ 95% CI, α = 0.01 ↔ 99% CI.</p>`)}
${COURSE('lecture student-loan repayment', R(`t.test(x = dat, mu = 14, alternative = "two.sided", conf.level = 0.95)`, `t = 1.4121, df = 74, p-value = 0.1621
alternative hypothesis: true mean is not equal to 14
95 percent confidence interval:
 13.59604 16.36929`) + '<p>14 is inside (13.60, 16.37), so do not reject at α = 0.05. The p-value 0.1621 &gt; 0.05 agrees.</p>')}
${COURSE('Lab 12 mtcars', '<p>Testing μ = 12 mpg: the 95% CI is (17.92, 22.26). 12 is outside it, so reject (p = 1.463e-08).</p>')}
${COURSE('Lab 12 helmets (two proportions)', '<p>The 95% CI for p_A − p_B is (−0.00575, −0.00149). It does not contain 0, so reject H₀: p_A = p_B (p = 0.0008648).</p>')}
${TRAP('<p>With a one-sided alternative, R prints a one-sided CI like (−1.63, Inf). Use the two-sided rule only with two-sided tests.</p>')}`,
      checks: [
        { type: 'mc', q: 'A 95% CI for μ is (2.1, 3.4). Testing H₀: μ = 3 vs Hₐ: μ ≠ 3 at α = 0.05…', choices: ['Reject H₀', 'Do not reject H₀'], answer: 1, why: '3 is inside the interval.' },
        { type: 'mc', q: 'Same CI (2.1, 3.4). Testing H₀: μ = 4 at α = 0.05…', choices: ['Reject H₀', 'Do not reject H₀'], answer: 0, why: '4 is outside the interval.' },
        { type: 'mc', q: 'To match a test at α = 0.01, use a…', choices: ['90% CI', '95% CI', '99% CI', '1% CI'], answer: 2, why: '100(1 − 0.01)% = 99%.' },
        { type: 'mc', q: 'A 95% CI for p_A − p_B is (−0.0058, −0.0015). Is there a difference at α = 0.05?', choices: ['Yes, 0 is not in the interval', 'No, the numbers are tiny', 'No, the interval is negative', 'Can\'t tell'], answer: 0, why: 'The null value for a difference is 0; it\'s outside, so reject.' },
      ],
    },

    // ====================== REGRESSION ======================
    {
      id: 'reg-1', unit: 'reg', short: 'Least squares',
      guide: 'Understand how the least-squares method determine the best-fit line.',
      practice: 'reg-line',
      body: String.raw`
${KEY(String.raw`<p><b>HW 14 answer:</b> <i>"A line fits the data well if the vertical distances from the observed points to the line are small. To measure the fit, square each distance and sum them all. The best-fitting line is the one with the smallest total of squared distances."</i></p>`)}
<p>Those vertical distances are the <b>residuals</b>: \(e_i = y_i - \hat y_i\) (observed − predicted). Least squares minimizes \(\sum e_i^2\).</p>
\[\hat\beta_1 = \frac{S_{xy}}{S_{xx}} = \frac{\sum (x_i - \bar x)(y_i - \bar y)}{\sum (x_i - \bar x)^2} \qquad \hat\beta_0 = \bar y - \hat\beta_1 \bar x\]
${COURSE('lecture SCUBA (x = depth, y = max dive time)', R(`x <- 5:10 * 10
y <- c(80, 55, 45, 35, 25, 22)
Sxx <- sum((x - mean(x))^2)
Sxy <- sum((x - mean(x)) * (y - mean(y)))
beta_1_hat <- Sxy / Sxx
beta_0_hat <- mean(y) - beta_1_hat * mean(x)
c(beta_0_hat, beta_1_hat)`, '[1] 127.238095  -1.114286') + String.raw`<p>Here \(S_{xx} = 1750\) and \(S_{xy} = -1950\), so \(\hat\beta_1 = -1950/1750 \approx -1.114\). Line: \(\hat y = 127.24 - 1.114x\).</p>`)}
${PAPER(String.raw`<p>A full table by hand is unlikely without a calculator. Expect to be <b>given</b> \(S_{xx}\), \(S_{xy}\), and the means (or R output), then compute \(\hat\beta_1\) and \(\hat\beta_0\). Know what each line of the code above computes.</p>`)}`,
      checks: [
        { type: 'mc', q: 'The least-squares line is the line that…', choices: ['passes through the most points', 'minimizes the sum of squared vertical distances (residuals)', 'minimizes the sum of horizontal distances', 'has the largest R²'], answer: 1, why: 'Smallest total of squared vertical distances.' },
        { type: 'num', q: 'Given \\(S_{xx} = 10\\) and \\(S_{xy} = 6\\). What is \\(\\hat\\beta_1\\)?', answer: 0.6, tol: 0.0001, why: '6/10 = 0.6.' },
        { type: 'num', q: 'Same data: \\(\\bar x = 3\\), \\(\\bar y = 4\\), \\(\\hat\\beta_1 = 0.6\\). What is \\(\\hat\\beta_0\\)?', answer: 2.2, tol: 0.0001, why: '4 − 0.6 × 3 = 4 − 1.8 = 2.2.' },
        { type: 'num', q: 'With \\(\\hat y = 2.2 + 0.6x\\), a point is (4, 4). Its residual?', answer: -0.6, tol: 0.0001, why: 'ŷ = 2.2 + 2.4 = 4.6; e = y − ŷ = 4 − 4.6 = −0.6.' },
      ],
    },
    {
      id: 'reg-2', unit: 'reg', short: 'Fitting and interpreting',
      guide: 'Use R to fit a linear model and interpret the intercept and slope in context',
      practice: 'reg-line',
      body: String.raw`
${R('mod <- lm(y ~ x)        # response FIRST, then predictor\nmod$coefficients')}
${COURSE('HW 14 Q1 (sparrow hawks)', R(`mod <- lm(new ~ return)
mod$coefficients`, `(Intercept)      return
 31.9342592  -0.3040229`) + String.raw`<p>\(\hat y = 31.934 - 0.304x\), with x = percent returning and y = percent new.</p>`)}
${KEY(String.raw`<p><b>Slope template:</b> "The slope, [\(\hat\beta_1\)], represents the estimated change in the expected [y] for a 1-[unit] increase in [x]."</p>
<p><b>Intercept template:</b> "The intercept, [\(\hat\beta_0\)], represents the expected [y] when [x] is 0." If x = 0 isn't realistic: "…does not have a practical interpretation, since [x = 0] is not realistic."</p>`)}
${COURSE('lecture SCUBA', String.raw`<p>"The slope, −1.114, represents the estimated decrease in maximum dive time for a 1-ft increase in depth, about 1.114 minutes." The intercept 127.24 has no practical meaning (a 0-ft dive).</p>`)}
<h3>Predicting</h3>
${R('predict(mod, newdata = data.frame(x = 95))\n# or by hand: mod$coefficients[1] + mod$coefficients[2] * 95', `       1
21.38095`)}
<ul><li><b>Interpolation</b> (x inside the data range) is fine.</li><li><b>Extrapolation</b> (outside the range) is risky: "The line may no longer be a valid model." SCUBA depths run 50–100 ft, so predicting at 110 ft is extrapolation.</li></ul>
${FIX('<p><b>HW 14 Q4:</b> the key writes ŷ = 60.767 − 0.166x, but the R output slope is <b>+0.1656</b>, so ŷ = 60.767 + 0.166x. <b>HW 14 Q3:</b> the code puts heart rate as x even though part (a) says heart rate is the response.</p>')}`,
      checks: [
        { type: 'mc', q: 'In <code>lm(new ~ return)</code>, which variable is the response (y)?', choices: ['new', 'return', 'both', 'neither'], answer: 0, why: 'lm(y ~ x): response goes first.' },
        { type: 'mc', q: 'Sparrow hawks: slope −0.304. Correct interpretation?', choices: ['For each 1-percentage-point increase in adults returning, the expected percent of new birds decreases by about 0.304 points', 'When 0% return, there are 0.304% new birds', 'The correlation is −0.304', '30.4% of the variation is explained'], answer: 0, why: 'Slope = change in expected y per 1-unit increase in x.' },
        { type: 'num', q: 'ŷ = 60.77 + 0.166x. Predict y at x = 10.', answer: 62.43, tol: 0.02, why: '0.166 × 10 = 1.66; 60.77 + 1.66 = 62.43.' },
        { type: 'mc', q: 'SCUBA depths in the data run from 50 to 100 ft. Should you use the line to predict at 110 ft?', choices: ['Yes, it\'s close to 100', 'No, that is extrapolation; the line may not hold outside the data', 'Yes, because R² is high', 'No, because the slope is negative'], answer: 1, why: 'Outside the observed x range → extrapolation.' },
      ],
    },
    {
      id: 'reg-3', unit: 'reg', short: 'Slope and correlation tests',
      guide: 'Perform and interpret a hypothesis test for the slope as well as a correlation test',
      practice: 'reg-cor',
      body: String.raw`
<h3>Slope test</h3>
<p>\(H_0: \beta_1 = 0\) (x tells us nothing about y) vs \(H_a: \beta_1 \ne 0\). \(t = \hat\beta_1 / SE\), df \(= n - 2\). R prints it in <code>summary(mod)</code>.</p>
${COURSE('HW 14 Q4 (women paid hourly)', R('summary(mod)', `Coefficients:
            Estimate Std. Error t value Pr(>|t|)
(Intercept) 60.76718    0.14438 420.879  < 2e-16 ***
Year         0.16565    0.01915   8.648 1.18e-05 ***

Residual standard error: 0.2473 on 9 degrees of freedom
Multiple R-squared:  0.8926,	Adjusted R-squared:  0.8807`) + String.raw`<p>Read the <b>Year</b> row: t = 0.16565/0.01915 = 8.648, p = 1.18e-05. "We therefore reject the null hypothesis and conclude that the slope, \(\beta_1\), is significantly different from 0. This provides evidence of a significant linear relationship."</p>`)}
<h3>Correlation test</h3>
\[H_0: \rho = 0 \qquad t = \frac{r\sqrt{n-2}}{\sqrt{1-r^2}}, \quad df = n - 2\]
${COURSE('HW 14 Q2 (family members)', R('cor.test(x = year, y = family_member, conf.level = 0.95, alternative = "two.sided")', `t = -3.6588, df = 5, p-value = 0.01461
alternative hypothesis: true correlation is not equal to 0
sample estimates:
       cor
-0.8532687`) + '<p>"With a p-value of 0.01461, we reject the null hypothesis and conclude that the correlation coefficient is significantly different from zero."</p>')}
${TRAP(String.raw`<p><b>Lab 13 mtcars:</b> ${C('cor.test(..., conf.level = 0.99)')} gave p = 0.01708. With α = 0.01, that's <b>not</b> significant (the 99% CI (−0.032, 0.728) contains 0). It would be significant at 0.05. Always check which α.</p>`)}
${KEY('<p>In simple regression, the slope test and the correlation test give the <b>same t and p-value</b>.</p>')}
<p><b>Assumptions (Lab 13):</b> random sample, linearity, normality, constant variance, independence.</p>`,
      checks: [
        { type: 'num', q: '\\(r = 0.6\\), \\(n = 27\\). Compute \\(t = r\\sqrt{n-2}/\\sqrt{1-r^2}\\). (√25 = 5, √0.64 = 0.8)', answer: 3.75, tol: 0.001, why: '0.6 × 5 / 0.8 = 3 / 0.8 = 3.75.' },
        { type: 'num', q: 'Degrees of freedom for that correlation test?', answer: 25, tol: 0, why: 'n − 2 = 25.' },
        { type: 'mc', q: 'In the summary above, the Year row shows Pr(>|t|) = 1.18e-05. At α = 0.05…', choices: ['reject H₀: β₁ = 0; significant linear relationship', 'do not reject; no relationship', 'accept H₀', 'the intercept is significant, so reject'], answer: 0, why: '0.0000118 < 0.05.' },
        { type: 'mc', q: 'cor.test gives p = 0.01708 with conf.level = 0.99 (α = 0.01). Conclusion?', choices: ['Significant linear relationship', 'Insufficient evidence of a significant linear relationship', 'ρ = 0 is proven', 'r = 0'], answer: 1, why: '0.01708 > 0.01.' },
        { type: 'num', q: 'cor.test printed df = 5. How many data points?', answer: 7, tol: 0, why: 'df = n − 2 → n = 7.' },
      ],
    },
    {
      id: 'reg-4', unit: 'reg', short: 'R² and residual checks',
      guide: 'Evaluate overall model fit (e.g. R^2) and check model assumptions using residual diagnostics',
      practice: 'reg-summary',
      body: String.raw`
<h3>R²</h3>
\[R^2 = 1 - \frac{SSE}{SST} = r^2\]
${KEY(String.raw`<p><b>Template:</b> "Approximately [R² × 100]% of the variation in [y] can be explained by the variation in [x], using the best-fit regression line."</p>
<p>SCUBA: R² = 0.927 → 92.7% explained (so 7.3% not explained). Hawks 56%: "captures a substantial portion … not perfect". Swim/heart rate 1.5%: "fits the data poorly".</p>
<p>From r: square it. From R²: \(r = \pm\sqrt{R^2}\), with the <b>sign of the slope</b>.</p>`)}
<h3>Assumptions, checked with residuals</h3>
<table class="tbl"><tr><th>Assumption</th><th>Check with</th></tr>
<tr><td>Linearity</td><td>residual plot: no curve</td></tr>
<tr><td>Constant variance</td><td>residual plot: even spread, no funnel</td></tr>
<tr><td>Normality</td><td>Q-Q plot (points near the line), ${C('shapiro.test()')} (large p = OK)</td></tr>
<tr><td>Independence</td><td>how the data were collected</td></tr></table>
<div class="plots">
<figure>${resid('good')}<figcaption><b>Good:</b> random scatter around 0</figcaption></figure>
<figure>${resid('fan')}<figcaption><b>Funnel:</b> non-constant variance</figcaption></figure>
<figure>${resid('curve')}<figcaption><b>U-shape:</b> not linear</figcaption></figure></div>
${COURSE('Lab 12 / lecture Shapiro-Wilk', R('shapiro.test(diffs)', `	Shapiro-Wilk normality test

data:  diffs
W = 0.9086, p-value = 0.3862`) + '<p>p = 0.3862 &gt; 0.05: no evidence against normality. (Small p → not normal.)</p>')}
<h3>Outliers: the 2s rule</h3>
<p>Flag a point if \(|\text{residual}| &gt; 2s\), where s = "Residual standard error" (${C('sum_mod$sigma')}).</p>
${COURSE('lecture SCUBA', R(`sum_mod$sigma
abs(resid(mod)) > 2 * sum_mod$sigma`, `[1] 6.528327
    1     2     3     4     5     6
FALSE FALSE FALSE FALSE FALSE FALSE`) + '<p>2s ≈ 13.06; the largest |residual| is 8.48, so there are no outliers.</p>')}
${FIX('<p><b>SCUBA slide:</b> <code>sqrt(SSE / 6-2)</code> should be <code>sqrt(SSE / (6-2))</code>; 2s is 13.06, not 10.28. <b>HW 14 Q1(d):</b> the largest residual in size is observation 2 (−5.87), not 11. No outliers either way (2s = 7.33).</p>')}`,
      checks: [
        { type: 'num', q: 'r = 0.9. What is R²?', answer: 0.81, tol: 0.0001, why: '0.9² = 0.81.' },
        { type: 'num', q: 'R² = 0.64 and the slope is negative. What is r?', answer: -0.8, tol: 0.0001, why: '√0.64 = 0.8, with the slope\'s sign: −0.8.' },
        { type: 'mc', q: 'R² = 0.927 for SCUBA. Which sentence is right?', choices: ['92.7% of the dives are explained by depth', 'About 92.7% of the variation in max dive time can be explained by the variation in depth, using the best-fit line', 'The correlation is 0.927', 'The slope is 0.927'], answer: 1, why: 'R² = proportion of variation in y explained by the line.' },
        { type: 'mc', q: 'A residual plot fans out (spread grows with fitted values). Which assumption fails?', choices: ['Linearity', 'Constant variance', 'Independence', 'None'], answer: 1, why: 'Funnel shape → non-constant variance.' },
        { type: 'mc', q: 'Residual standard error s = 2.5. A point has residual 6. Outlier by the 2s rule?', choices: ['Yes, |6| > 5', 'No, 6 < 2.5 × 3', 'No, residuals can\'t be outliers', 'Only if negative'], answer: 0, why: '2s = 5, and |6| > 5.' },
      ],
    },
  ];

  window.GUIDE = { UNITS, STEPS };
})();
