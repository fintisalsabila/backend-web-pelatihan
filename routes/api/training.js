const training = require('../../controllers/api/training');

module.exports = {
    configure: function(app) {
        app.route('/listJadwalTraining').get(training.listJadwalTraining);
        app.route('/listTrainingParticipant').get(training.listTrainingParticipant);
        app.route('/addParticipant').post(training.addParticipant);
        app.route('/updateParticipantStatus').post(training.updateParticipantStatus);
        app.route('/listMekanikDealer').get(training.listMekanikDealer);
        app.route('/getListNamaPeserta').get(training.getListNamaPeserta);
        app.route('/getModules').get(training.getModules);
    }
};
