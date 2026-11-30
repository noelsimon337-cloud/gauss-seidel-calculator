const $ = (id) => document.getElementById(id);
const readValues = (parent) => [...$(parent).querySelectorAll('input')].map(input => {
  const value = input.value.trim();
  return value === '' ? NaN : Number(value);
});
const fmt = (n) => Number(n).toPrecision(9).replace(/(?:\.0+|(?:(\.\d*?)0+))$/, '$1');

$('calculate').addEventListener('click', () => {
  $('message').textContent = '';
  $('solution').textContent = 'Your results will appear here.';
  const values = readValues('matrixA');
  const A = [values.slice(0,3), values.slice(3,6), values.slice(6,9)];
  const b = readValues('vectorB');
  let x = readValues('initialX');
  const tolerance = Number($('tolerance').value);
  const maxIterations = Number($('maxIterations').value);

  if ([...values, ...b, ...x, tolerance, maxIterations].some(v => !Number.isFinite(v))) {
    $('message').textContent = 'Please fill in every field with a valid number.';
    return;
  }
  if (A.some((row, i) => Math.abs(row[i]) < 1e-14)) {
    $('message').textContent = 'Each diagonal coefficient must be non-zero.';
    return;
  }
  if (tolerance <= 0 || !Number.isInteger(maxIterations) || maxIterations < 1) {
    $('message').textContent = 'Tolerance must be positive and maximum iterations must be a positive integer.';
    return;
  }

  const tbody = $('iterationTable').querySelector('tbody');
  tbody.innerHTML = '';
  let converged = false;
  let lastError = Infinity;
  for (let k = 1; k <= maxIterations; k++) {
    const previous = [...x];
    for (let i = 0; i < 3; i++) {
      let sum = b[i];
      for (let j = 0; j < 3; j++) if (j !== i) sum -= A[i][j] * x[j];
      x[i] = sum / A[i][i];
    }
    lastError = Math.max(...x.map((value, i) => Math.abs(value - previous[i])));
    const row = document.createElement('tr');
    [k, ...x.map(fmt), fmt(lastError)].forEach(value => {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.appendChild(cell);
    });
    tbody.appendChild(row);
    if (lastError < tolerance) { converged = true; break; }
  }

  $('solution').innerHTML = x.map((value, i) =>
    `<div><strong>x${i + 1}</strong><span>${fmt(value)}</span></div>`
  ).join('');
  $('message').textContent = converged
    ? `Converged within ${tolerance} after ${tbody.rows.length} iteration(s).`
    : `Maximum iterations reached. The requested tolerance was not achieved (last change: ${fmt(lastError)}).`;
  $('message').style.color = converged ? '#18794e' : '#9a6700';
});
