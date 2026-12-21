const calculateEventHours = ({
    eventType,
    hoursPerformed,
  }) => {
    const multipliers = {
      GENERAL: 2,
      SHELTER_CLEANING: 4,
    };
  
    const multiplier = multipliers[eventType];
  
    if (!multiplier) {
      throw new Error(
        `Invalid event type: ${eventType}`,
      );
    }
  
    return hoursPerformed * multiplier;
  };
  
const calculateIdentificationHours = (quantity) => {
    return quantity * 5;
  };

const calculateSterilizationHours = (quantity) => {
    return quantity * 10;
  };

const calculateAdoptionHours = (quantity) => {
    return quantity * 100;
  };

const calculateAccreditedHours = ({
  type,
  eventType,
  hoursPerformed,
  quantity,
  participantsCount,
  animalsEnrolled,
  infrastructureAvailable,
  reactionsCount,
  donationAmount,
}) => {
  switch (type) {
    case "EVENT":
      return calculateEventHours({
        eventType,
        hoursPerformed,
      });

    case "INDUCTION":
      return 10;

    case "IDENTIFICATION":
      return calculateIdentificationHours(quantity);
    
    case "STERILIZATION":
        return calculateSterilizationHours(quantity);
    
    case "ADOPTION":
        return calculateAdoptionHours(quantity);
    
    case "ADOPTION_MODULE":
        return quantity * 40;
    
    case "TALK":
        return participantsCount >= 50 ? 50 : 0;
    
    case "CAMPAIGN":
        return animalsEnrolled >= 60 && infrastructureAvailable
            ? 100
            : 0;

    case "MEDIA":
        return 30;
    
    case "SOCIAL_MEDIA":
        return 5 + Math.floor(reactionsCount / 5);
    
    case "DONATION":
        return Math.floor(donationAmount / 50);

    case "ADMINISTRATIVE":
        return 0;
        
    default:
      throw new Error(
        `Accreditation type ${type} does not have a calculation rule yet`,
      );
  }
};
  
  module.exports = {
    calculateAccreditedHours,
  };