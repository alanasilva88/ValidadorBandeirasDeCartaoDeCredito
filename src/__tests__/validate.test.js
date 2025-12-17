const { validateCard } = require('../index.js');

describe('Validação de múltiplas bandeiras', () => {
  test.each([
    ['4556445430934510', 'Visa'],
    ['5405790365857495', 'Mastercard'],
    ['378562407941783', 'American Express'],
    ['6062821983307027', 'Hipercard'],
    ['5059947027763870', 'Aura'],
  ])('Cartão %s deve ser da bandeira %s', (number, brand) => {
    const r = validateCard(number);
    expect(r.brand).toBe(brand);
    expect(r.ok).toBe(true);
  });
});

test('Número inválido falha Luhn', () => {
  const r = validateCard('4012888888881882');
  expect(r.luhn).toBe(false);
  expect(r.ok).toBe(false);
});