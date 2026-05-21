/**
 * local.example.js
 *
 * Copia este archivo a `config/local.js` y rellena tus credenciales.
 * `config/local.js` esta en .gitignore y NO se sube al repositorio.
 *
 * Mas info: https://sailsjs.com/docs/anatomy/config/local-js
 */

module.exports = {

  custom: {
    vonageApplicationId: 'TU_APPLICATION_ID',
    vonagePrivateKeyPath: './private.key',
    vonageFromName: 'MiApp',
  },

  session: {
    secret: 'cambia_esto_por_un_string_aleatorio_largo',
  },

  // port: 1337,
  // environment: 'development',
};
