const {check}= require('express-validator');

const studentChecks = [
    check('nombreCompleto').notEmpty().withMessage('nombreCompleto is required'),
    check('matricula').notEmpty().withMessage('matricula is required'),
    check('correoPersonal').optional().isEmail().withMessage('Invalid email'),
    check('correoInstitucional').isEmail().withMessage('Invalid email'),
    check('escuela').notEmpty().withMessage('escuela is required'),
    check('carrera').notEmpty().withMessage('carrera is required'),
    check('fechaArranque').custom((value) => {
        if (!value.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)) {
            throw new Error('Invalid date');
        }
        return true;
    }),
    check('nombreAuditor').notEmpty().withMessage('nombreAuditor is required'),
    check('telefono').notEmpty().withMessage('telefono is required'),
    check('fechaNacimiento').isDate().withMessage('Invalid date'),
    check('horasCubrir').isNumeric().withMessage('Invalid number'),
    check('horasAcreditadas').isNumeric().withMessage('Invalid number'),
    check('horasPendientes').isNumeric().withMessage('Invalid number'),
    check('cartaAceptacion').notEmpty().withMessage('cartaAceptacion is required'),
    check('facebookUsuario').optional({ checkFalsy: true }).notEmpty(),
    check('instagramUsuario').optional({ checkFalsy: true }).notEmpty(),
    check('tiktokUsuario').optional({ checkFalsy: true }).notEmpty(),
    check('xUsuario').optional({ checkFalsy: true }).notEmpty(),
    check('youtubeUsuario').optional({ checkFalsy: true }).notEmpty(),
    check('linkedinUsuario').optional({ checkFalsy: true }).notEmpty(),
    check('cartaTermino').notEmpty().withMessage('cartaTermino is required'),
    check('constanciaPlatica').notEmpty().withMessage('constanciaPlatica is required'),
];

module.exports = {
    studentChecks,
};
