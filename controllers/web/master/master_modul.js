var connection = require("../../../config/db_prod");
var uuidv1 = require('uuid/v1');
var path = require('path');

function MasterModul() {
    this.addModulForm = function(req, res) {
        res.render('master_modul/add');
    };

    this.submitInsertModul = function(req, res) {
        let IdModul = uuidv1(); // Generate a unique identifier
        const modulName = req.body.modulName;
        const pdfFileName = req.files[0]?.filename; // Use optional chaining for safety
        const createdAt = new Date();
        const createdBy = req.session.user.id;
        const modifiedAt = new Date();
        const modifiedBy = req.session.user.id;
    
        if (!pdfFileName) {
            return res.status(400).send('File upload failed.');
        }
    
        connection.acquire(function(err, con) {
            if (err) throw err;
    
            // Fetch the maximum IdModul
            con.query('SELECT MAX(CAST(IdModul AS UNSIGNED)) AS maxId FROM master_modul', function(err, results) {
                if (err) {
                    con.release();
                    console.log(err);
                    return res.status(500).send('Failed to get max IdModul.');
                }
    
                const maxId = results[0]?.maxId;
                if (maxId !== null && maxId !== undefined) {
                    // Ensure the next ID is a valid number
                    IdModul = (parseInt(maxId, 10) + 1).toString();
                } else {
                    IdModul = '50000'; // Default starting ID if table is empty
                }
    
                // Insert data into master_modul table
                con.query(
                    'INSERT INTO master_modul (IdModul, modulName, pdfFileName, createdAt, createdBy, modifiedAt, modifiedBy) VALUES (?, ?, ?, ?, ?, ?, ?)', 
                    [IdModul, modulName, pdfFileName, createdAt, createdBy, modifiedAt, modifiedBy],
                    function(err, results) {
                        con.release();
                        if (err) {
                            console.log(err);
                            return res.status(500).send('Failed to insert data.');
                        } else {
                            res.redirect('/MasterModul/Index');
                        }
                    }
                );
            });
        });
    };

    this.selectModul = function(req, res) {
        connection.acquire(function(err, con) {
            if (err) {
                console.log(err);
                return res.render('master_modul/index', {
                    title: 'Data Master Modul',
                    data: [],
                    message: 'Error fetching data'
                });
            }
            con.query('SELECT * FROM master_modul', function(err, results) {
                con.release();
                if (err) {
                    console.log(err);
                    return res.render('master_modul/index', {
                        title: 'Data Master Modul',
                        data: [],
                        message: 'Error fetching data'
                    });
                } else {
                    res.render('master_modul/index', {
                        title: 'Data Master Modul',
                        data: results,
                        message: null
                    });
                }
            });
        });
    };

    this.editModulForm = function(req, res) {
        var IdModul = req.query.id;

        connection.acquire(function(err, con) {
            if (err) {
                console.log(err);
                return res.redirect('/MasterModul/Index');
            }
            con.query('SELECT * FROM master_modul WHERE IdModul = ?', [IdModul], function(err, results) {
                con.release();
                if (err) {
                    console.log(err);
                    return res.redirect('/MasterModul/Index');
                } else {
                    res.render('master_modul/edit', {
                        title: 'Edit Data Master Modul',
                        data: results[0]
                    });
                }
            });
        });
    };

    this.submitUpdateModul = function(req, res) {
        var IdModul = req.params.id;
        var modulName = req.body.modulName;
        var pdfFileName = req.files[0] ? req.files[0].filename : null;
        var modifiedAt = new Date();
        var modifiedBy = req.session.user.id;
    
        if (!pdfFileName) {
            return res.status(400).send('File upload is required.');
        }
    
        connection.acquire(function(err, con) {
            if (err) {
                console.log(err);
                return res.redirect('/MasterModul/Edit?id=' + IdModul);
            }
    
            // Get the old file name for deletion
            con.query('SELECT pdfFileName FROM master_modul WHERE IdModul = ?', [IdModul], function(err, results) {
                if (err) {
                    con.release();
                    console.log(err);
                    return res.redirect('/MasterModul/Edit?id=' + IdModul);
                }
    
                var oldFile = results[0].pdfFileName;
    
                // Update the record with the new pdfFileName
                var query = 'UPDATE master_modul SET modulName = ?, pdfFileName = ?, modifiedAt = ?, modifiedBy = ? WHERE IdModul = ?';
                var params = [modulName, pdfFileName, modifiedAt, modifiedBy, IdModul];
    
                con.query(query, params, function(err, results) {
                    con.release();
                    if (err) {
                        console.log(err);
                        return res.redirect('/MasterModul/Edit?id=' + IdModul);
                    } else {
                        // Delete the old file
                        var fs = require('fs');
                        var path = require('path');
                        var oldFilePath = path.join(__dirname, '../../../uploads', oldFile);
    
                        fs.unlink(oldFilePath, function(err) {
                            if (err) {
                                console.log('Failed to delete old file:', oldFile);
                            } else {
                                console.log('Successfully deleted old file:', oldFile);
                            }
                        });
    
                        res.redirect('/MasterModul/Index');
                    }
                });
            });
        });
    };
    

    this.deleteModul = function(req, res) {
        var IdModul = req.query.id;

        connection.acquire(function(err, con) {
            if (err) {
                console.log(err);
                return res.redirect('/MasterModul/Index');
            }
            con.query('DELETE FROM master_modul WHERE IdModul = ?', [IdModul], function(err, results) {
                con.release();
                if (err) {
                    console.log(err);
                    return res.redirect('/MasterModul/Index');
                } else {
                    res.redirect('/MasterModul/Index');
                }
            });
        });
    };

    this.viewForm = function(req, res) {
        var id = req.query.id;
        connection.acquire(function(err, con) {
            if (err) throw err;
            con.query('SELECT * FROM master_modul WHERE IdModul = ?', [id], function(err, results) {
                con.release();
                if (err) {
                    console.log(err);
                } else {
                    res.render('master_modul/view', {
                        title: 'View Data Master Modul',
                        data: results[0]
                    });
                }
            });
        });
    };

    this.viewPDF = function(req, res) {
        var fileName = req.params.fileName;
        var filePath = path.join(__dirname, '../../../uploads', fileName);

        res.contentType('application/pdf');
        res.sendFile(filePath, function(err) {
            if (err) {
                console.log(err);
                res.status(500).send('File not found.');
            }
        });
    };
}

module.exports = MasterModul;
