/**
 * SmsController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */
const path = require('path');
const { Vonage } = require('@vonage/server-sdk');

const applicationId =
  process.env.VONAGE_APPLICATION_ID ||
  (sails.config.custom && sails.config.custom.vonageApplicationId);

const privateKeyPath =
  process.env.VONAGE_PRIVATE_KEY_PATH ||
  (sails.config.custom && sails.config.custom.vonagePrivateKeyPath) ||
  path.join(__dirname, '../../private.key');

const fromName =
  process.env.VONAGE_FROM_NAME ||
  (sails.config.custom && sails.config.custom.vonageFromName) ||
  'SMS App';

if (!applicationId) {
  sails.log.warn('VONAGE_APPLICATION_ID no configurado. Define la variable de entorno o sails.config.custom.vonageApplicationId.');
}

const vonage = new Vonage({
  applicationId: applicationId,
  privateKey: privateKeyPath,
});

module.exports = {
  sendsms: async function (req, res) {
    try {
      const to = req.body.number;
      const text = req.body.text;

      if (!to || !text) {
        return res.status(400).send({ code: 0, message: 'number y text son requeridos' });
      }

      let response;
      await vonage.messages
        .send({
          text: text,
          message_type: 'text',
          to: to,
          from: fromName,
          channel: 'sms',
        })
        .then((resp) => {
          sails.log.info('Mensaje enviado correctamente');
          response = resp;
        })
        .catch((err) => {
          sails.log.error('Error enviando mensaje', err);
          response = { error: err.message };
        });

      return res.status(200).send({
        code: 1,
        response: response,
      });
    } catch (error) {
      sails.log.error(error);
      return res.status(500).send({ code: 0, message: 'Error interno' });
    }
  },

  inbound: async function (req, res) {
    sails.log.info('Webhook inbound:', req.body);
    return res.status(200).send({ code: 1, message: 'ok' });
  },

  status: async function (req, res) {
    sails.log.info('Webhook status:', req.body);
    return res.status(200).send({ code: 1, message: 'ok' });
  },
};
