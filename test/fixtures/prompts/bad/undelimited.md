Why does this crash? Return a one-paragraph answer. Done when: the cause is named.

function load(id) {
  const row = db.get(id);
  return row.name;
}
TypeError: Cannot read properties of undefined (reading 'name')
    at load (/app/src/load.js:3:14)
    at main (/app/src/index.js:9:3)
