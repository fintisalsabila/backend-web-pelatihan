const db = require("../../config/db_prod");

function TrainingController() {

    this.listJadwalTraining = (req, res) => {
        const sql = `
            SELECT 
                mt.IdTraining, mt.trainingName, mt.trainingStartDate, mt.trainingEndDate, 
                mt.status, mt.trainingLocationName, mt.trainingLocationAddress, 
                mt.trainingLocationLatitude, mt.trainingLocationLongitude, 
                mt.trainingLocationDetail, mt.trainingDescription, mt.trainingType, 
                mt.trainingOnlineLink, mt.trainingTime
            FROM master_training mt
            ORDER BY mt.trainingStartDate ASC
        `;
        db.query(sql, (err, results) => {
            if (err) {
                return res.status(500).json({ status: 500, message: err.message, data: [] });
            }
            res.status(200).json({ status: 200, message: "Success", data: results });
        });
    };

    this.listTrainingParticipant = (req, res) => {
        const { statusAccPemilik } = req.query;
        const sql = `
            SELECT 
                tp.IdPeserta,
                u.jabatan_nama,
                u.ahass_name,
                u.ahass_code,
                tp.IdTraining,
                mt.trainingName,
                tp.statusAccPemilik,
                mt.trainingStartDate,
                mt.trainingEndDate,
                tp.rejectReason,
                u.name AS name
            FROM training_participants tp
            INNER JOIN users u ON tp.id = u.id
            INNER JOIN master_training mt ON tp.IdTraining = mt.IdTraining
            WHERE tp.statusAccPemilik = ?
        `;
        db.query(sql, [statusAccPemilik], (err, results) => {
            if (err) {
                return res.status(500).json({ status: 500, error: err.message });
            }
            res.status(200).json({ 
                status: 200, 
                message: 'Training participants retrieved successfully', 
                data: results 
            });
        });
    };

    this.addParticipant = (req, res) => {
        const { IdPeserta, IdTraining, statusAccPemilik, rejectReason, id } = req.body;

        const checkUserSql = `SELECT id, name FROM users WHERE id = ?`;
        db.query(checkUserSql, [id], (userErr, userResult) => {
            if (userErr) {
                return res.status(500).json({ status: 500, error: userErr.message });
            }
            if (userResult.length === 0) {
                return res.status(404).json({ status: 404, message: 'User not found' });
            }

            const sql = `
                INSERT INTO training_participants (IdPeserta, IdTraining, statusAccPemilik, rejectReason, id)
                VALUES (?, ?, ?, ?, ?)
            `;
            const params = [IdPeserta, IdTraining, statusAccPemilik, rejectReason, id];
            db.query(sql, params, (err, result) => {
                if (err) {
                    return res.status(500).json({ status: 500, error: err.message });
                }
                res.status(200).json({
                    status: 200,
                    message: 'Participant added successfully',
                    data: {
                        id: result.insertId,
                        name: userResult[0].name,
                        employee_kode: userResult[0].id,
                        employee_nama: userResult[0].name
                    }
                });
            });
        });
    };

    this.updateParticipantStatus = (req, res) => {
        const { kodeAhass, IdPeserta, statusAccPemilik, rejectReason } = req.body;
        const sql = `
            UPDATE training_participants 
            SET statusAccPemilik = ?, rejectReason = ? 
            WHERE IdPeserta = ? 
              AND id IN (SELECT id FROM users WHERE ahass_code = ?)
        `;
        const params = [statusAccPemilik, rejectReason, IdPeserta, kodeAhass];
        db.query(sql, params, (err, result) => {
            if (err) {
                return res.status(500).json({ status: 500, error: err.message });
            }
            res.status(200).json({ 
                status: 200, 
                message: 'Participant status updated successfully' 
            });
        });
    };

    this.listMekanikDealer = (req, res) => {
        const { jabatan_kode } = req.query;

        if (jabatan_kode !== 'MK12345') {
            return res.status(400).json({
                status: 400,
                message: "Invalid or missing jabatan_kode. Only 'MK12345' is allowed.",
                data: []
            });
        }

        const sql = `
            SELECT 
                u.ahass_code,
                u.ahass_id,
                u.name,
                u.id,
                u.jabatan_kode,
                u.jabatan_nama,
                u.jabatan_id
            FROM users u
            WHERE u.jabatan_kode = ?
        `;

        db.query(sql, [jabatan_kode], (err, results) => {
            if (err) {
                return res.status(500).json({
                    status: 500,
                    message: err.message,
                    data: []
                });
            }

            res.status(200).json({
                status: 200,
                message: "Success",
                data: results
            });
        });
    };

    this.getListNamaPeserta = (req, res) => {
        const sql = `
            SELECT 
                u.id,
                u.name,
                u.jabatan_kode,
                u.jabatan_nama
            FROM users u
        `;

        db.query(sql, (err, results) => {
            if (err) {
                return res.status(500).json({
                    status: 500,
                    message: err.message,
                    data: []
                });
            }

            res.status(200).json({
                status: 200,
                message: "Success",
                data: results
            });
        });
    };

    this.getModules = (req, res) => {
        const sql = `
            SELECT 
                IdModul,
                modulName,
                modulImage,
                pdfFileName,
                pdfUrl
            FROM master_modul`;

        db.query(sql, (err, results) => {
            if (err) {
                return res.status(500).json({
                    status: 500,
                    message: 'Error fetching data',
                    error: err.message
                });
            }

            res.status(200).json({
                status: 200,
                message: 'Modules retrieved successfully',
                data: results
            });
        });
    };
}

module.exports = new TrainingController();