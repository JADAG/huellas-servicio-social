const {check}= require('express-validator');

const surveyChecks = [
    check('hasPets').isBoolean().withMessage('hasPets must be a boolean'),
    check('petType').optional().isString().withMessage('petType must be a string'),
    check('dogCount').optional().isInt().withMessage('dogCount must be an integer'),
    check('catCount').optional().isInt().withMessage('catCount must be an integer'),
    check('petIdentified').isBoolean().withMessage('petIdentified must be a boolean'),
    check('spayedNeutered').isBoolean().withMessage('spayedNeutered must be a boolean'),
    check('reasonNotSpayedNeutered').optional().isString().withMessage('reasonNotSpayedNeutered must be a string'),
    check('interestedInSpayNeuterInfo').isBoolean().withMessage('interestedInSpayNeuterInfo must be a boolean'),
    check('vaccinationUpToDate').isBoolean().withMessage('vaccinationUpToDate must be a boolean'),
    check('dewormingFrequency').optional().isString().withMessage('dewormingFrequency must be a string'),
    check('vetVisitFrequency').optional().isString().withMessage('vetVisitFrequency must be a string'),
    check('foodWaterFrequency').optional().isString().withMessage('foodWaterFrequency must be a string'),
    check('petLivingSpace').optional().isString().withMessage('petLivingSpace must be a string'),
    check('petSpaceConditions').optional().isString().withMessage('petSpaceConditions must be a string'),
    check('interestedInAnimalWelfareTalk').isBoolean().withMessage('interestedInAnimalWelfareTalk must be a boolean'),
    check('livingConditionsInColony').optional().isString().withMessage('livingConditionsInColony must be a string'),
    check('sufficientVeterinaryFacilities').isBoolean().withMessage('sufficientVeterinaryFacilities must be a boolean'),
    check('petFamilyRelationship').optional().isString().withMessage('petFamilyRelationship must be a string'),
    check('strayPetsInColony').isBoolean().withMessage('strayPetsInColony must be a boolean'),
    check('strayPetHealth').optional().isString().withMessage('strayPetHealth must be a string'),
    check('signsOfAbuseOrAbandonment').isBoolean().withMessage('signsOfAbuseOrAbandonment must be a boolean'),
    check('uncontrolledReproduction').isBoolean().withMessage('uncontrolledReproduction must be a boolean'),
    check('awarenessOfSpayNeuterCampaigns').isBoolean().withMessage('awarenessOfSpayNeuterCampaigns must be a boolean'),
    check('willingnessToContribute').isBoolean().withMessage('willingnessToContribute must be a boolean'),
    check('generalComments').optional().isString().withMessage('generalComments must be a string'),
];

module.exports = {
    surveyChecks,
};
