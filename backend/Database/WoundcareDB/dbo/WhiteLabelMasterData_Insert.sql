DECLARE 
    @WhiteLabelId INT = 3,
    @CreatedBy NVARCHAR(100) = NULL,
    @CreatedOn DATETIME = GETDATE();

INSERT INTO BodyRegions
(
    UnqGUID, WhiteLabelId, Region, RegionGroup, 
    IsMidline, IsActive, IsDeleted, CreatedBy, CreatedOn
)
VALUES
(NEWID(), @WhiteLabelId, 'Head', 'Face/Scalp/Neck/Hands/Feet', 0, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Scalp', 'Face/Scalp/Neck/Hands/Feet', 0, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Face', 'Face/Scalp/Neck/Hands/Feet', 0, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Toe', 'Face/Scalp/Neck/Hands/Feet', 0, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Foot', 'Face/Scalp/Neck/Hands/Feet', 0, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Heel', 'Face/Scalp/Neck/Hands/Feet', 0, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Midfoot', 'Face/Scalp/Neck/Hands/Feet', 0, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Ankle', 'Trunk/Arms/Legs', 0, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Calf / Lower Leg', 'Trunk/Arms/Legs', 0, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Thigh', 'Trunk/Arms/Legs', 0, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Hip', 'Trunk/Arms/Legs', 0, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Buttock', 'Trunk/Arms/Legs', 0, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Sacral Region', 'Trunk/Arms/Legs', 1, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Back', 'Trunk/Arms/Legs', 1, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Leg (unspecified)', 'Trunk/Arms/Legs', 0, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Skin (unspecified site)', 'Trunk/Arms/Legs', 1, 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Surgical Site (unspecified)', 'Trunk/Arms/Legs', 0, 1, 0, @CreatedBy, @CreatedOn);


INSERT INTO woundtypes
(
    UnqGUID,
    WhiteLabelId,
    Name,
    IsActive,
    IsDeleted,
    CreatedBy,
    CreatedOn
)
VALUES
(NEWID(), @WhiteLabelId, 'Diabetic Lower-Extremity Ulcer (DLU)', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Venous Leg Ulcer (VLU)', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Pressure Ulcer', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Surgical Wound', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Traumatic Wound', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Chronic/Other Ulcer', 1, 0, @CreatedBy, @CreatedOn);

INSERT INTO ChronicUlcerCodes
(
    UnqGUID,
    WhiteLabelId,
    Name,
    Label,
    IsActive,
    IsDeleted,
    CreatedBy,
    CreatedOn,
    UpdatedBy,
    UpdatedOn
)
VALUES
-- 1-15: Thigh ulcers
(NEWID(), @WhiteLabelId, 'L97.101', 'Non-pressure chronic ulcer of unspecified thigh limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.102', 'Non-pressure chronic ulcer of unspecified thigh with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.103', 'Non-pressure chronic ulcer of unspecified thigh with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.104', 'Non-pressure chronic ulcer of unspecified thigh with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.109', 'Non-pressure chronic ulcer of unspecified thigh with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.111', 'Non-pressure chronic ulcer of right thigh limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.112', 'Non-pressure chronic ulcer of right thigh with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.113', 'Non-pressure chronic ulcer of right thigh with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.114', 'Non-pressure chronic ulcer of right thigh with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.119', 'Non-pressure chronic ulcer of right thigh with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.121', 'Non-pressure chronic ulcer of left thigh limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.122', 'Non-pressure chronic ulcer of left thigh with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.123', 'Non-pressure chronic ulcer of left thigh with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.124', 'Non-pressure chronic ulcer of left thigh with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.129', 'Non-pressure chronic ulcer of left thigh with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- 16-30: Calf ulcers
(NEWID(), @WhiteLabelId, 'L97.201', 'Non-pressure chronic ulcer of unspecified calf limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.202', 'Non-pressure chronic ulcer of unspecified calf with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.203', 'Non-pressure chronic ulcer of unspecified calf with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.204', 'Non-pressure chronic ulcer of unspecified calf with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.209', 'Non-pressure chronic ulcer of unspecified calf with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.211', 'Non-pressure chronic ulcer of right calf limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.212', 'Non-pressure chronic ulcer of right calf with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.213', 'Non-pressure chronic ulcer of right calf with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.214', 'Non-pressure chronic ulcer of right calf with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.219', 'Non-pressure chronic ulcer of right calf with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.221', 'Non-pressure chronic ulcer of left calf limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.222', 'Non-pressure chronic ulcer of left calf with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.223', 'Non-pressure chronic ulcer of left calf with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.224', 'Non-pressure chronic ulcer of left calf with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.229', 'Non-pressure chronic ulcer of left calf with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- 31-45: Ankle ulcers
(NEWID(), @WhiteLabelId, 'L97.301', 'Non-pressure chronic ulcer of unspecified ankle limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.302', 'Non-pressure chronic ulcer of unspecified ankle with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.303', 'Non-pressure chronic ulcer of unspecified ankle with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.304', 'Non-pressure chronic ulcer of unspecified ankle with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.309', 'Non-pressure chronic ulcer of unspecified ankle with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.311', 'Non-pressure chronic ulcer of right ankle limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.312', 'Non-pressure chronic ulcer of right ankle with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.313', 'Non-pressure chronic ulcer of right ankle with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.314', 'Non-pressure chronic ulcer of right ankle with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.319', 'Non-pressure chronic ulcer of right ankle with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.321', 'Non-pressure chronic ulcer of left ankle limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.322', 'Non-pressure chronic ulcer of left ankle with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.323', 'Non-pressure chronic ulcer of left ankle with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.324', 'Non-pressure chronic ulcer of left ankle with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.329', 'Non-pressure chronic ulcer of left ankle with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- 46-60: Heel and midfoot ulcers
(NEWID(), @WhiteLabelId, 'L97.401', 'Non-pressure chronic ulcer of unspecified heel and midfoot limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.402', 'Non-pressure chronic ulcer of unspecified heel and midfoot with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.403', 'Non-pressure chronic ulcer of unspecified heel and midfoot with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.404', 'Non-pressure chronic ulcer of unspecified heel and midfoot with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.409', 'Non-pressure chronic ulcer of unspecified heel and midfoot with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.411', 'Non-pressure chronic ulcer of right heel and midfoot limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.412', 'Non-pressure chronic ulcer of right heel and midfoot with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.413', 'Non-pressure chronic ulcer of right heel and midfoot with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.414', 'Non-pressure chronic ulcer of right heel and midfoot with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.419', 'Non-pressure chronic ulcer of right heel and midfoot with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.421', 'Non-pressure chronic ulcer of left heel and midfoot limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.422', 'Non-pressure chronic ulcer of left heel and midfoot with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.423', 'Non-pressure chronic ulcer of left heel and midfoot with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.424', 'Non-pressure chronic ulcer of left heel and midfoot with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.429', 'Non-pressure chronic ulcer of left heel and midfoot with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- 61-75: Other parts of foot
(NEWID(), @WhiteLabelId, 'L97.501', 'Non-pressure chronic ulcer of other part of unspecified foot limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.502', 'Non-pressure chronic ulcer of other part of unspecified foot with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.503', 'Non-pressure chronic ulcer of other part of unspecified foot with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.504', 'Non-pressure chronic ulcer of other part of unspecified foot with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.509', 'Non-pressure chronic ulcer of other part of unspecified foot with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.511', 'Non-pressure chronic ulcer of other part of right foot limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.512', 'Non-pressure chronic ulcer of other part of right foot with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.513', 'Non-pressure chronic ulcer of other part of right foot with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.514', 'Non-pressure chronic ulcer of other part of right foot with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.519', 'Non-pressure chronic ulcer of other part of right foot with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.521', 'Non-pressure chronic ulcer of other part of left foot limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.522', 'Non-pressure chronic ulcer of other part of left foot with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.523', 'Non-pressure chronic ulcer of other part of left foot with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.524', 'Non-pressure chronic ulcer of other part of left foot with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.529', 'Non-pressure chronic ulcer of other part of left foot with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- 76-90: Other part of lower leg
(NEWID(), @WhiteLabelId, 'L97.801', 'Non-pressure chronic ulcer of other part of unspecified lower leg limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.802', 'Non-pressure chronic ulcer of other part of unspecified lower leg with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.803', 'Non-pressure chronic ulcer of other part of unspecified lower leg with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.804', 'Non-pressure chronic ulcer of other part of unspecified lower leg with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.809', 'Non-pressure chronic ulcer of other part of unspecified lower leg with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.811', 'Non-pressure chronic ulcer of other part of right lower leg limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.812', 'Non-pressure chronic ulcer of other part of right lower leg with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.813', 'Non-pressure chronic ulcer of other part of right lower leg with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.814', 'Non-pressure chronic ulcer of other part of right lower leg with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.819', 'Non-pressure chronic ulcer of other part of right lower leg with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.821', 'Non-pressure chronic ulcer of other part of left lower leg limited to breakdown of skin', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.822', 'Non-pressure chronic ulcer of other part of left lower leg with fat layer exposed', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.823', 'Non-pressure chronic ulcer of other part of left lower leg with necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.824', 'Non-pressure chronic ulcer of other part of left lower leg with necrosis of bone', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L97.829', 'Non-pressure chronic ulcer of other part of left lower leg with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- 91-105: Other part of foot, heels
(NEWID(), @WhiteLabelId, 'L98.101', 'Other specified disorders of skin and subcutaneous tissue of thigh', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L98.201', 'Other specified disorders of skin and subcutaneous tissue of calf', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L98.301', 'Other specified disorders of skin and subcutaneous tissue of ankle', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L98.401', 'Other specified disorders of skin and subcutaneous tissue of heel', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L98.501', 'Other specified disorders of skin and subcutaneous tissue of midfoot', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L98.601', 'Other specified disorders of skin and subcutaneous tissue of forefoot', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L98.701', 'Other specified disorders of skin and subcutaneous tissue of unspecified part of lower limb', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L98.801', 'Other specified disorders of skin and subcutaneous tissue of other parts of lower limb', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L98.901', 'Other specified disorders of skin and subcutaneous tissue of unspecified site', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L98.999', 'Other specified disorders of skin and subcutaneous tissue, unspecified', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

(NEWID(), @WhiteLabelId, 'L99.101', 'Non-pressure chronic ulcer of unspecified thigh with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L99.102', 'Non-pressure chronic ulcer of right thigh with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L99.103', 'Non-pressure chronic ulcer of left thigh with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L99.201', 'Non-pressure chronic ulcer of unspecified calf with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L99.202', 'Non-pressure chronic ulcer of right calf with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L99.203', 'Non-pressure chronic ulcer of left calf with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L99.301', 'Non-pressure chronic ulcer of unspecified ankle with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L99.302', 'Non-pressure chronic ulcer of right ankle with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L99.303', 'Non-pressure chronic ulcer of left ankle with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L99.401', 'Non-pressure chronic ulcer of unspecified heel and midfoot with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L99.402', 'Non-pressure chronic ulcer of right heel and midfoot with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L99.403', 'Non-pressure chronic ulcer of left heel and midfoot with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L99.501', 'Non-pressure chronic ulcer of unspecified forefoot with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L99.502', 'Non-pressure chronic ulcer of right forefoot with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L99.503', 'Non-pressure chronic ulcer of left forefoot with unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'L99.999', 'Non-pressure chronic ulcer of unspecified site, unspecified severity', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL);

DECLARE @U1 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.101' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U2 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.102' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U3 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.103' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U4 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.104' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U5 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.109' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U6 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.111' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U7 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.112' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U8 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.113' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U9 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.114' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U10 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.119' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U11 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.121' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U12 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.122' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U13 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.123' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U14 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.124' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U15 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.129' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U16 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.201' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U17 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.202' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U18 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.203' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U19 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.204' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U20 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.209' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U21 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.211' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U22 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.212' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U23 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.213' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U24 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.214' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U25 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.219' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U26 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.221' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U27 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.222' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U28 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.223' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U29 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.224' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U30 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.229' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U31 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.301' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U32 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.302' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U33 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.303' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U34 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.304' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U35 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.309' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U36 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.311' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U37 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.312' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U38 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.313' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U39 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.314' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U40 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.319' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U41 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.321' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U42 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.322' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U43 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.323' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U44 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.324' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U45 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.329' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U46 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.401' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U47 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.402' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U48 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.403' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U49 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.404' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U50 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.409' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U51 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.411' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U52 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.412' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U53 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.413' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U54 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.414' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U55 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.419' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U56 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.421' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U57 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.422' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U58 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.423' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U59 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.424' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U60 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.429' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U61 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.501' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U62 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.502' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U63 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.503' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U64 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.504' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U65 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.509' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U66 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.511' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U67 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.512' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U68 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.513' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U69 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.514' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U70 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.519' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U71 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.521' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U72 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.522' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U73 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.523' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U74 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.524' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U75 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.529' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U76 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.801' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U77 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.802' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U78 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.803' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U79 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.804' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U80 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.809' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U81 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.811' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U82 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.812' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U83 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.813' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U84 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.814' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U85 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.819' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U86 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.821' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U87 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.822' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U88 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.823' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U89 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.824' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U90 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.829' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U91 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.901' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U92 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.902' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U93 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.903' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U94 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.904' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U95 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.909' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U96 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.911' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U97 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.912' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U98 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.913' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U99 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.914' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U100 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.919' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U101 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.921' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U102 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.922' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U103 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.923' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U104 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.924' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U105 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.929' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U106 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L97.411' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U107 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L98.412' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U108 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L98.413' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U109 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L98.414' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U110 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L98.419' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U111 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L98.421' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U112 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L98.422' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U113 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L98.423' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U114 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L98.424' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U115 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L98.429' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U116 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L98.491' AND WhiteLabelId = @WhiteLabelId);

DECLARE @U117 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L98.491' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U118 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L98.493' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U119 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L98.494' AND WhiteLabelId = @WhiteLabelId);
DECLARE @U120 INT = (SELECT Id FROM ChronicUlcerCodes WHERE Name = 'L98.499' AND WhiteLabelId = @WhiteLabelId);



DECLARE @DLU INT = (SELECT Id FROM WoundTypes WHERE Name = 'Diabetic Lower-Extremity Ulcer (DLU)' AND WhiteLabelId = @WhiteLabelId);
DECLARE @VLU INT = (SELECT Id FROM WoundTypes WHERE Name = 'Venous Leg Ulcer (VLU)' AND WhiteLabelId = @WhiteLabelId);
DECLARE @Pressure INT = (SELECT Id FROM WoundTypes WHERE Name = 'Pressure Ulcer' AND WhiteLabelId = @WhiteLabelId);
DECLARE @Surgical INT = (SELECT Id FROM WoundTypes WHERE Name = 'Surgical Wound' AND WhiteLabelId = @WhiteLabelId);
DECLARE @Traumatic INT = (SELECT Id FROM WoundTypes WHERE Name = 'Traumatic Wound' AND WhiteLabelId = @WhiteLabelId);
DECLARE @Chronic INT = (SELECT Id FROM WoundTypes WHERE Name = 'Chronic/Other Ulcer' AND WhiteLabelId = @WhiteLabelId);

INSERT INTO WoundTypesChronicUlcerCodeMappings
(
    UnqGUID,
    WhiteLabelId,
    WoundTypeId,
    ChronicUlcerCodeId,
    IsActive,
    IsDeleted,
    CreatedBy,
    CreatedOn,
    UpdatedBy,
    UpdatedOn
)
VALUES
-- DLU 1-21
(NEWID(), @WhiteLabelId, @DLU, @U1, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U2, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U3, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U4, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U5, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U6, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U7, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U8, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U9, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U10, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U11, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U12, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U13, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U14, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U15, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U16, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U17, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U18, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U19, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U20, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @U21, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- VLU 22-41
(NEWID(), @WhiteLabelId, @VLU, @U22, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U23, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U24, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U25, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U26, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U27, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U28, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U29, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U30, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U31, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U32, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U33, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U34, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U35, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U36, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U37, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U38, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U39, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U40, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @U41, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- Pressure 42-61
(NEWID(), @WhiteLabelId, @Pressure, @U42, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U43, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U44, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U45, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U46, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U47, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U48, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U49, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U50, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U51, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U52, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U53, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U54, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U55, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U56, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U57, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U58, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U59, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U60, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @U61, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- Surgical 62-81
(NEWID(), @WhiteLabelId, @Surgical, @U62, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U63, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U64, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U65, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U66, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U67, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U68, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U69, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U70, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U71, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U72, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U73, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U74, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U75, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U76, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U77, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U78, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U79, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U80, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @U81, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- Traumatic 82-101
(NEWID(), @WhiteLabelId, @Traumatic, @U82, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U83, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U84, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U85, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U86, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U87, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U88, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U89, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U90, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U91, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U92, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U93, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U94, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U95, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U96, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U97, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U98, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U99, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U100, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @U101, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- Chronic 102-120
(NEWID(), @WhiteLabelId, @Chronic, @U102, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U103, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U104, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U105, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U106, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U107, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U108, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U109, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U110, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U111, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U112, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U113, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U114, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U115, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U116, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U117, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U118, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U119, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @U120, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL);


DECLARE @I1 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.001' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I2 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.002' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I3 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.003' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I4 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.004' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I5 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.005' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I6 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.008' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I7 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.009' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I8 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.011' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I9 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.012' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I10 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.013' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I11 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.014' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I12 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.015' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I13 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.018' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I14 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.019' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I15 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.021' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I16 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.022' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I17 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.023' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I18 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.024' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I19 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.025' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I20 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.028' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I21 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.029' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I22 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.201' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I23 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.202' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I24 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.203' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I25 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.204' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I26 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.205' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I27 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.208' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I28 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.209' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I29 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.211' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I30 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.212' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I31 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.213' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I32 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.214' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I33 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.215' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I34 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.218' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I35 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.219' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I36 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.221' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I37 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.222' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I38 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.223' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I39 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.224' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I40 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.225' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I41 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.228' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I42 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I83.229' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I43 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'Group 2- Two diagnosis codes are required- Venous insufficiency plus Chronic Ulcer code' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I44 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'Venous insufficiency' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I45 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.011' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I46 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.012' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I47 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.013' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I48 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.019' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I49 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.031' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I50 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.032' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I51 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.033' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I52 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.039' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I53 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.2' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I54 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.311' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I55 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.312' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I56 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.313' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I57 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.319' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I58 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.331' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I59 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.332' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I60 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.333' AND WhiteLabelId = @WhiteLabelId);
DECLARE @I61 INT = (SELECT Id FROM ICD10Codes WHERE Name = 'I87.339' AND WhiteLabelId = @WhiteLabelId);


INSERT INTO WoundTypesICDCodeMappings
(
    UnqGUID,
    WhiteLabelId,
    WoundTypeId,
    ICDCodeId,
    IsActive,
    IsDeleted,
    CreatedBy,
    CreatedOn,
    UpdatedBy,
    UpdatedOn
)
VALUES
-- DLU (1-11)
(NEWID(), @WhiteLabelId, @DLU, @I1, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @I2, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @I3, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @I4, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @I5, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @I6, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @I7, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @I8, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @I9, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @I10, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @DLU, @I11, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- VLU (12-21)
(NEWID(), @WhiteLabelId, @VLU, @I12, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @I13, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @I14, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @I15, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @I16, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @I17, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @I18, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @I19, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @I20, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @VLU, @I21, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- Pressure (22-31)
(NEWID(), @WhiteLabelId, @Pressure, @I22, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @I23, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @I24, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @I25, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @I26, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @I27, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @I28, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @I29, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @I30, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Pressure, @I31, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- Surgical (32-41)
(NEWID(), @WhiteLabelId, @Surgical, @I32, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @I33, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @I34, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @I35, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @I36, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @I37, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @I38, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @I39, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @I40, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Surgical, @I41, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- Traumatic (42-51)
(NEWID(), @WhiteLabelId, @Traumatic, @I42, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @I43, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @I44, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @I45, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @I46, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @I47, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @I48, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @I49, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @I50, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Traumatic, @I51, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- Chronic/Other (52-61)
(NEWID(), @WhiteLabelId, @Chronic, @I52, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @I53, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @I54, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @I55, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @I56, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @I57, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @I58, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @I59, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @I60, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @Chronic, @I61, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL);




INSERT INTO FieldValueDetails
(
    UnqGUID,
    WhiteLabelId,
    WoundTypeId,
    FieldName,
    ValueDesc,
    IsActive,
    IsDeleted,
    CreatedBy,
    CreatedOn
)
VALUES
-- ----------------- LATERALITY (No WoundTypeId) -----------------
(NEWID(), @WhiteLabelId, NULL, 'Laterality', 'Right', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, NULL, 'Laterality', 'Left', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, NULL, 'Laterality', 'Unspecified (midline only)', 1, 0, @CreatedBy, @CreatedOn),

-- ----------------- SEVERITY (DLU)
(NEWID(), @WhiteLabelId, @DLU, 'Severity', 'Skin breakdown', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @DLU, 'Severity', 'Fat layer exposed', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @DLU, 'Severity', 'Necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @DLU, 'Severity', 'Necrosis of bone', 1, 0, @CreatedBy, @CreatedOn),

-- ----------------- STAGE (No WoundTypeId)
(NEWID(), @WhiteLabelId, NULL, 'Stage', 'Stage 1', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, NULL, 'Stage', 'Stage 2', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, NULL, 'Stage', 'Stage 3', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, NULL, 'Stage', 'Stage 4', 1, 0, @CreatedBy, @CreatedOn),

-- ----------------- ETIOLOGY (No WoundTypeId)
(NEWID(), @WhiteLabelId, NULL, 'Etiology', 'DLU: Diabetes Type (Type 1, Type 2, Secondary, Drug/Chemical)', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, NULL, 'Etiology', 'VLU: Venous Insufficiency (Yes/No)', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, NULL, 'Etiology', 'Surgical: Complication (Disruption/Superficial/Deep)', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, NULL, 'Etiology', 'Traumatic: Mechanism (Laceration/Crush/Avulsion/Burn/Other)', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, NULL, 'Etiology', 'All: Encounter Type (A/D/S)', 1, 0, @CreatedBy, @CreatedOn),

-- ----------------- ENCOUNTER (No WoundTypeId)
(NEWID(), @WhiteLabelId, NULL, 'Encounter', 'Initial (A)', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, NULL, 'Encounter', 'Subsequent (D)', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, NULL, 'Encounter', 'Sequela (S)', 1, 0, @CreatedBy, @CreatedOn),

-- ----------------- DIABETES TYPE (DLU)
(NEWID(), @WhiteLabelId, @DLU, 'DiabetesType', 'Type 1', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @DLU, 'DiabetesType', 'Type 2', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @DLU, 'DiabetesType', 'Secondary (Underlying)', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @DLU, 'DiabetesType', 'Drug/Chemical Induced', 1, 0, @CreatedBy, @CreatedOn),

-- ----------------- VENOUS (VLU)
(NEWID(), @WhiteLabelId, @VLU, 'Venous', 'Yes', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @VLU, 'Venous', 'No', 1, 0, @CreatedBy, @CreatedOn),

-- ----------------- COMPLICATION TYPE (SURGICAL)
(NEWID(), @WhiteLabelId, @Surgical, 'ComplicationType', 'Disruption', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @Surgical, 'ComplicationType', 'Superficial Infection', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @Surgical, 'ComplicationType', 'Deep/Organ Infection', 1, 0, @CreatedBy, @CreatedOn),

-- ----------------- MECHANISM (TRAUMATIC)
(NEWID(), @WhiteLabelId, @Traumatic, 'Mechanism', 'Laceration', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @Traumatic, 'Mechanism', 'Crush', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @Traumatic, 'Mechanism', 'Avulsion', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @Traumatic, 'Mechanism', 'Burn', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @Traumatic, 'Mechanism', 'Other', 1, 0, @CreatedBy, @CreatedOn),

-- ----------------- SEVERITY (VLU)
(NEWID(), @WhiteLabelId, @VLU, 'Severity', 'Skin breakdown', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @VLU, 'Severity', 'Fat layer exposed', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @VLU, 'Severity', 'Necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @VLU, 'Severity', 'Necrosis of bone', 1, 0, @CreatedBy, @CreatedOn),

-- ----------------- SEVERITY (CHRONIC)
(NEWID(), @WhiteLabelId, @Chronic, 'Severity', 'Skin breakdown', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @Chronic, 'Severity', 'Fat layer exposed', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @Chronic, 'Severity', 'Necrosis of muscle', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @Chronic, 'Severity', 'Necrosis of bone', 1, 0, @CreatedBy, @CreatedOn),

-- ----------------- SEVERITY (PRESSURE ULCER)
(NEWID(), @WhiteLabelId, @Pressure, 'Severity', 'Stage 1', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @Pressure, 'Severity', 'Stage 2', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @Pressure, 'Severity', 'Stage 3', 1, 0, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, @Pressure, 'Severity', 'Stage 4', 1, 0, @CreatedBy, @CreatedOn);

INSERT INTO ICD10Codes
(
    UnqGUID,
    WhiteLabelId,
    Name,
    Label,
    IsDeleted,
    IsActive,
    CreatedBy,
    CreatedOn
)
VALUES
(NEWID(), @WhiteLabelId, 'I83.001', 'Varicose veins of unspecified lower extremity with ulcer of thigh', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.002', 'Varicose veins of unspecified lower extremity with ulcer of calf', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.003', 'Varicose veins of unspecified lower extremity with ulcer of ankle', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.004', 'Varicose veins of unspecified lower extremity with ulcer of heel and midfoot', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.005', 'Varicose veins of unspecified lower extremity with ulcer other part of foot', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.008', 'Varicose veins of unspecified lower extremity with ulcer other part of lower leg', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.009', 'Varicose veins of unspecified lower extremity with ulcer of unspecified site', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.011', 'Varicose veins of right lower extremity with ulcer of thigh', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.012', 'Varicose veins of right lower extremity with ulcer of calf', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.013', 'Varicose veins of right lower extremity with ulcer of ankle', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.014', 'Varicose veins of right lower extremity with ulcer of heel and midfoot', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.015', 'Varicose veins of right lower extremity with ulcer other part of foot', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.018', 'Varicose veins of right lower extremity with ulcer other part of lower leg', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.019', 'Varicose veins of right lower extremity with ulcer of unspecified site', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.021', 'Varicose veins of left lower extremity with ulcer of thigh', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.022', 'Varicose veins of left lower extremity with ulcer of calf', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.023', 'Varicose veins of left lower extremity with ulcer of ankle', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.024', 'Varicose veins of left lower extremity with ulcer of heel and midfoot', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.025', 'Varicose veins of left lower extremity with ulcer other part of foot', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.028', 'Varicose veins of left lower extremity with ulcer other part of lower leg', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.029', 'Varicose veins of left lower extremity with ulcer of unspecified site', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.201', 'Varicose veins of unspecified lower extremity with both ulcer of thigh and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.202', 'Varicose veins of unspecified lower extremity with both ulcer of calf and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.203', 'Varicose veins of unspecified lower extremity with both ulcer of ankle and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.204', 'Varicose veins of unspecified lower extremity with both ulcer of heel and midfoot and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.205', 'Varicose veins of unspecified lower extremity with both ulcer other part of foot and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.208', 'Varicose veins of unspecified lower extremity with both ulcer of other part of lower extremity and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.209', 'Varicose veins of unspecified lower extremity with both ulcer of unspecified site and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.211', 'Varicose veins of right lower extremity with both ulcer of thigh and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.212', 'Varicose veins of right lower extremity with both ulcer of calf and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.213', 'Varicose veins of right lower extremity with both ulcer of ankle and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.214', 'Varicose veins of right lower extremity with both ulcer of heel and midfoot and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.215', 'Varicose veins of right lower extremity with both ulcer other part of foot and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.218', 'Varicose veins of right lower extremity with both ulcer of other part of lower extremity and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.219', 'Varicose veins of right lower extremity with both ulcer of unspecified site and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.221', 'Varicose veins of left lower extremity with both ulcer of thigh and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.222', 'Varicose veins of left lower extremity with both ulcer of calf and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.223', 'Varicose veins of left lower extremity with both ulcer of ankle and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.224', 'Varicose veins of left lower extremity with both ulcer of heel and midfoot and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.225', 'Varicose veins of left lower extremity with both ulcer other part of foot and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.228', 'Varicose veins of left lower extremity with both ulcer of other part of lower extremity and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I83.229', 'Varicose veins of left lower extremity with both ulcer of unspecified site and inflammation', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Group 2- Two diagnosis codes are required- Venous insufficiency plus Chronic Ulcer code', '', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'Venous insufficiency', '', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.011', 'Postthrombotic syndrome with ulcer of right lower extremity', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.012', 'Postthrombotic syndrome with ulcer of left lower extremity', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.013', 'Postthrombotic syndrome with ulcer of bilateral lower extremity', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.019', 'Postthrombotic syndrome with ulcer of unspecified lower extremity', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.031', 'Postthrombotic syndrome with ulcer and inflammation of right lower extremity', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.032', 'Postthrombotic syndrome with ulcer and inflammation of left lower extremity', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.033', 'Postthrombotic syndrome with ulcer and inflammation of bilateral lower extremity', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.039', 'Postthrombotic syndrome with ulcer and inflammation of unspecified lower extremity', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.2', 'Venous insufficiency (chronic) (peripheral)', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.311', 'Chronic venous hypertension (idiopathic) with ulcer of right lower extremity', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.312', 'Chronic venous hypertension (idiopathic) with ulcer of left lower extremity', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.313', 'Chronic venous hypertension (idiopathic) with ulcer of bilateral lower extremity', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.319', 'Chronic venous hypertension (idiopathic) with ulcer of unspecified lower extremity', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.331', 'Chronic venous hypertension (idiopathic) with ulcer and inflammation of right lower extremity', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.332', 'Chronic venous hypertension (idiopathic) with ulcer and inflammation of left lower extremity', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.333', 'Chronic venous hypertension (idiopathic) with ulcer and inflammation of bilateral lower extremity', 0, 1, @CreatedBy, @CreatedOn),
(NEWID(), @WhiteLabelId, 'I87.339', 'Chronic venous hypertension (idiopathic) with ulcer and inflammation of unspecified lower extremity', 0, 1, @CreatedBy, @CreatedOn);



INSERT INTO Insurances 
    (UnqGUID, WhiteLabelId, Name, PhoneNo, IsActive, IsDeleted, CreatedBy, CreatedOn, UpdatedBy, UpdatedOn)
VALUES
    (NEWID(), @WhiteLabelId, 'Aetna Better Health', '+12025550185', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @WhiteLabelId, 'Cigna Healthcare', '+12021230185', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @WhiteLabelId, 'UnitedHealthcare Community Plan', '+11455550185', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @WhiteLabelId, 'Humana Medicare', '+11935410441', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @WhiteLabelId, 'Kaiser Permanente Medicare', '+14714444175', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL);

INSERT INTO Manufacturers
    (UnqGUID, WhiteLabelId, Name, Email, Phone, Address, IsDeleted, IsActive, CreatedBy, CreatedOn, UpdatedBy, UpdatedOn)
VALUES    
    (NEWID(), @WhiteLabelId, 'CAREMED INC.', NULL, NULL, NULL, 0, 1, @CreatedBy, @CreatedOn, NULL, NULL)

INSERT INTO Menus
(
    UnqGUID,
    WhiteLabelId,
    MenuName,
    PathName,
    IsSideBarMenu,
    ComponentName,
    Icon,
    MenuOrder,
    IsDeleted,
    CreatedBy,
    CreatedOn,
    UpdatedBy,
    UpdatedOn
)
VALUES
-- Menu entries for WhiteLabelId = @WhiteLabelId
(NEWID(), @WhiteLabelId, 'Users', '/users', 1, 'UserListing', 'IconUsersGroup', 2, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'Add User', '/add-user', 0, 'UserForm', NULL, NULL, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'Edit User', '/edit-user/:userId', 0, 'UserForm', NULL, NULL, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'Orders', '/orders', 1, 'OrderListing', 'IconShoppingCart', 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'Create Order', '/orders/new', 0, 'CreateOrder', NULL, NULL, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'View Order', '/orders/view/:orderGuid', 0, 'OrderDetail', NULL, NULL, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'Order Success', '/orders/success', 0, 'OrderSuccess', NULL, NULL, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'Users', '/', 0, 'UserListing', NULL, NULL, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'Orders', '/', 0, 'OrderListing', NULL, NULL, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'View User', '/view-user/:userId', 0, 'UserDetail', NULL, NULL, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, 'Reorder', 're-order/:orderGuid', 0, 'CreateOrder', NULL, NULL, 0, @CreatedBy, @CreatedOn, NULL, NULL);



INSERT INTO Roles
(
    UnqGUID,
    WhiteLabelId,
    RoleName,
    Description,
    CreatedBy,
    CreatedOn,
    IsActive,
    UpdatedBy,
    UpdatedOn,
    IsDeleted
)
VALUES
-- Admin
(NEWID(), @WhiteLabelId, 'Admin', 'Role for tenant administrator',
 @CreatedBy, @CreatedOn, 1, NULL, NULL, 0),

-- Order Admin
(NEWID(), @WhiteLabelId, 'Order Admin', 'Role for order administrator',
 @CreatedBy, @CreatedOn, 1, NULL, NULL, 0),

-- Healthcare Provider
(NEWID(), @WhiteLabelId, 'Healthcare Provider', 'Role for healthcare provider',
 @CreatedBy, @CreatedOn, 1, NULL, NULL, 0),

-- Office Manager
(NEWID(), @WhiteLabelId, 'Office Manager', 'Role for office manager',
 @CreatedBy, @CreatedOn, 1, NULL, NULL, 0);


-- Declare role variables for the given WhiteLabelId
DECLARE @R1 INT = (SELECT Id FROM Roles WHERE RoleName = 'Admin' AND WhiteLabelId = @WhiteLabelId);
DECLARE @R2 INT = (SELECT Id FROM Roles WHERE RoleName = 'Order Admin' AND WhiteLabelId = @WhiteLabelId);
DECLARE @R3 INT = (SELECT Id FROM Roles WHERE RoleName = 'Healthcare Provider' AND WhiteLabelId = @WhiteLabelId);
DECLARE @R4 INT = (SELECT Id FROM Roles WHERE RoleName = 'Office Manager' AND WhiteLabelId = @WhiteLabelId);


---- Declare menu variables for the given WhiteLabelId
DECLARE @M1 INT = (SELECT TOP 1 Id FROM Menus WHERE MenuName = 'Users' AND WhiteLabelId = @WhiteLabelId);
DECLARE @M2 INT = (SELECT TOP 1 Id FROM Menus WHERE MenuName = 'Add User' AND WhiteLabelId = @WhiteLabelId);
DECLARE @M3 INT = (SELECT TOP 1 Id FROM Menus WHERE MenuName = 'Edit User' AND WhiteLabelId = @WhiteLabelId);
DECLARE @M4 INT = (SELECT TOP 1 Id FROM Menus WHERE MenuName = 'Orders' AND WhiteLabelId = @WhiteLabelId);
DECLARE @M5 INT = (SELECT TOP 1 Id FROM Menus WHERE MenuName = 'Create Order' AND WhiteLabelId = @WhiteLabelId);
DECLARE @M6 INT = (SELECT TOP 1 Id FROM Menus WHERE MenuName = 'View Order' AND WhiteLabelId = @WhiteLabelId);
DECLARE @M7 INT = (SELECT TOP 1 Id FROM Menus WHERE MenuName = 'Order Success' AND WhiteLabelId = @WhiteLabelId);
DECLARE @M8 INT = (SELECT TOP 1 Id FROM Menus WHERE MenuName = 'Users' AND PathName = '/' AND WhiteLabelId = @WhiteLabelId);
DECLARE @M9 INT = (SELECT TOP 1 Id FROM Menus WHERE MenuName = 'Orders' AND PathName = '/' AND WhiteLabelId = @WhiteLabelId);
DECLARE @M10 INT = (SELECT TOP 1 Id FROM Menus WHERE MenuName = 'View User' AND WhiteLabelId = @WhiteLabelId);


INSERT INTO RoleAccessRights (UnqGUID, RoleId, WhiteLabelId, MenuId, IsDeleted, CreatedBy, CreatedOn, UpdatedBy, UpdatedOn)
VALUES
    (NEWID(), @R1, @WhiteLabelId, @M1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R1, @WhiteLabelId, @M2, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R1, @WhiteLabelId, @M3, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R1, @WhiteLabelId, @M6, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R1, @WhiteLabelId, @M4, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R1, @WhiteLabelId, @M8, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R2, @WhiteLabelId, @M1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R2, @WhiteLabelId, @M2, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    
    (NEWID(), @R2, @WhiteLabelId, @M3, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R2, @WhiteLabelId, @M8, 1, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R2, @WhiteLabelId, @M4, 1, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R2, @WhiteLabelId, @M6, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R3, @WhiteLabelId, @M5, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R3, @WhiteLabelId, @M6, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R4, @WhiteLabelId, @M5, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    
    (NEWID(), @R4, @WhiteLabelId, @M6, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R3, @WhiteLabelId, @M9, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R4, @WhiteLabelId, @M9, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R3, @WhiteLabelId, @M7, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R4, @WhiteLabelId, @M7, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    
    (NEWID(), @R1, @WhiteLabelId, @M10, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R2, @WhiteLabelId, @M10, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R4, @WhiteLabelId, @M4, 0, @CreatedBy, @CreatedOn, NULL, NULL),
    (NEWID(), @R3, @WhiteLabelId, @M4, 0, @CreatedBy, @CreatedOn, NULL, NULL)
;

DECLARE @WhiteLabelId INT = 3;
DECLARE @CreatedBy NVARCHAR(100) = NULL;
DECLARE @CreatedOn DATETIME = GETDATE();

-- Add with different values as needed in whitelabel
INSERT INTO Organizations (
    UnqGUID, WhiteLabelId, OrgName, AccountHolderName, AccountHolderTitle,
    OrgPhoneNo, OrgFax, OrgEmail, ContactName, ContactPhoneNo, ContactEmail,
    CountryId, StateId, ShippingAddress, City, Zipcode,
    BillingCountryId, BillingStateId, BillingAddress, BillingCity, BillingZipcode,
    AccountPayableContactName, AccountPayableEmail, AccountPayableMobileNo,
    BillingContactName, BillingEmail, BillingMobileNo, BillerType,
    NPINumber, TaxID, PTAN, SalesRep,
    CreatedBy, CreatedOn, IsDeleted, IsActive, OrgFHIRId
)
VALUES
-- 1
(NEWID(), @WhiteLabelId, 'NorthStar Health Group', 'Dr. Aaron Mitchell', 'MD',
 '9001112200', '9001112201', 'info@northstarhg.com',
 'Aaron Mitchell', '9001112202', 'aaron.mitchell@northstarhg.com',
 1, 1, '100 Sunrise Blvd', 'Denver', '80204',
 1, 1, '100 Sunrise Blvd', 'Denver', '80204',
 'Linda Parker', 'linda.parker@northstarhg.com', '9001112203',
 'Mark Phillips', 'mark.phillips@northstarhg.com', '9001112204',
 'Group', '1234598765', '11-2233445', 'PT56781',
 'Jason Carter', @CreatedBy, @CreatedOn, 0, 1, NULL),

-- 2
(NEWID(), @WhiteLabelId, 'Evercare Regional Hospital', 'Dr. Sophia Carter', 'Administrator',
 '9002223300', '9002223301', 'contact@evercarerh.com',
 'Sophia Carter', '9002223302', 'sophia.carter@evercarerh.com',
 1, 2, '204 Meridian St', 'San Diego', '92102',
 1, 2, '204 Meridian St', 'San Diego', '92102',
 'Thomas Lee', 'thomas.lee@evercarerh.com', '9002223303',
 'Rachel Stone', 'rachel.stone@evercarerh.com', '9002223304',
 'Individual', '9876543201', '22-3344556', 'PT67892',
 'Michelle Rogers', @CreatedBy, @CreatedOn, 0, 1, NEWID()),


 -- Change organization ID once added
 INSERT INTO Facilities(
    UnqGUID, OrganizationId, WhiteLabelId, Name, FacilityType, CountryId,
    StateId, Address, City, Zipcode, FacilityPhoneNo, FacilityEmail,
    FacilityContactName, FacilityContactPhoneNo, FacilityContactEmail,
    FacilityContactFax, AdditionalInformation, IsDeleted, IsActive,
    CreatedBy, CreatedOn, FacilityFHIRId
)
VALUES
(NEWID(), 21, @WhiteLabelId, 'Sunrise Wellness Center', 'Clinic', 1, 1,
 '12 Harmony Street', 'Denver', '80203', '9011112222', 'contact@sunrisewc.com',
 'Dr. Laura Knight', '9011112223', 'laura.knight@sunrisewc.com',
 '9011112224', 'Specialized outpatient wellness services', 0, 1, @CreatedBy, @CreatedOn, NULL),

(NEWID(), 22, @WhiteLabelId, 'Lakeside General Hospital', 'Hospital', 1, 2,
 '45 Careview Road', 'San Diego', '92101', '9022223333', 'info@lakesidegh.com',
 'Michael Carter', '9022223334', 'mcarter@lakesidegh.com',
 '9022223335', '24/7 emergency and inpatient services', 0, 1, @CreatedBy, @CreatedOn, NULL),

(NEWID(), 23, @WhiteLabelId, 'Precision Diagnostics Lab', 'Lab', 1, 1,
 '78 Test Park Lane', 'Cleveland', '44101', '9033334444', 'support@precisiondx.com',
 'Angela Martinez', '9033334445', 'amartinez@precisiondx.com',
 '9033334446', 'Advanced imaging and lab testing', 0, 1, @CreatedBy, @CreatedOn, NULL)



DECLARE @OrganizationId INT = 21;
DECLARE @OrganizationId1 INT = 22;

INSERT INTO Products
(Id, UnqGUID, WhiteLabelId, OrganizationId, Name, ManufactureId, QCode, ProductDescription, NationalASP, MUELimit, IsActive, IsDeleted, CreatedBy, CreatedOn, UpdatedBy, UpdatedOn)
VALUES
(7,NEWID(), @WhiteLabelId, @OrganizationId, 'Amnio AMP', 1, 'QQ4250', 'Amniotic membrane product for advanced wound care', 2901.65, 100, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(8,NEWID(), @WhiteLabelId, @OrganizationId, 'Biovance SL', 1, 'Q4154', 'Decellularized, dehydrated human amniotic membrane - SL version', 142.00, 50, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(9,NEWID(), @WhiteLabelId, @OrganizationId, 'Membrane Wrap', 1, 'Q4205', 'Advanced membrane wrap for wound healing', 1190.43, 100, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL);

DECLARE @P1 INT = (SELECT Id FROM Products WHERE Name = 'Amnio AMP' AND WhiteLabelId = @WhiteLabelId);
DECLARE @P2 INT = (SELECT Id FROM Products WHERE Name = 'Biovance SL' AND WhiteLabelId = @WhiteLabelId);
DECLARE @P3 INT = (SELECT Id FROM Products WHERE Name = 'Membrane Wrap' AND WhiteLabelId = @WhiteLabelId);

 --Insert Product Sizes
INSERT INTO productsizeMappings
(Id,UnqGUID, ProductId, SizeUnit, Length, Width, MMValue, DiscSize, IsDeleted, IsActive, CreatedBy, CreatedOn, UpdatedBy, UpdatedOn, productSizeFHIRId)
VALUES
-- ProductId = @P1
(19,NEWID(), @P1, 'cm', 4, 4, NULL, NULL, 0, 1, @CreatedBy, @CreatedOn, NULL, NULL, NULL),
(20,NEWID(), @P1, 'cm', 10, 2, NULL, NULL, 0, 1, @CreatedBy, @CreatedOn, NULL, NULL, NULL),
(21,NEWID(), @P1, 'cm', 5, 3, NULL, NULL, 0, 1, @CreatedBy, @CreatedOn, NULL, NULL, NULL),

-- ProductId = @P2
(22,NEWID(), @P2, 'mm disc', NULL, NULL, 2, NULL, 0, 1, @CreatedBy, @CreatedOn, NULL, NULL, '3fd2135c-12dd-44fc-a66f-3062376736ee'),
(23,NEWID(), @P2, 'mm disc', NULL, NULL, 5, NULL, 0, 1, @CreatedBy, @CreatedOn, NULL, NULL, NULL),
(24,NEWID(), @P2, 'mm disc', NULL, NULL, 8, NULL, 0, 1, @CreatedBy, @CreatedOn, NULL, NULL, NULL),

-- ProductId = @P3
(25,NEWID(), @P3, 'cc', NULL, NULL, NULL, 3, 0, 1, @CreatedBy, @CreatedOn, NULL, NULL, NULL),
(26,NEWID(), @P3, 'cc', NULL, NULL, NULL, 7, 0, 1, @CreatedBy, @CreatedOn, NULL, NULL, NULL),
(27,NEWID(), @P3, 'cc', NULL, NULL, NULL, 9, 0, 1, @CreatedBy, @CreatedOn, NULL, NULL, NULL);


INSERT INTO OrgProductMappings
(UnqGUID, WhiteLabelId, OrganizationId, ProductId, DiscountRate, Price, IsActive, IsDeleted, CreatedBy, CreatedOn, UpdatedBy, UpdatedOn)
VALUES
-- ProductId = @P1
(NEWID(), @WhiteLabelId, @OrganizationId1, @P1, 2.00, 20.00, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @OrganizationId, @P1, 2.00, 20.00, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @OrganizationId, @P1, 2.00, 20.00, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- ProductId = @P2
(NEWID(), @WhiteLabelId, @OrganizationId1, @P2, 5.00, 50.00, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @OrganizationId, @P2, NULL, NULL, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),

-- ProductId = @P3
(NEWID(), @WhiteLabelId, @OrganizationId1, @P3, 2.00, 20.00, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL),
(NEWID(), @WhiteLabelId, @OrganizationId, @P3, 2.00, 20.00, 1, 0, @CreatedBy, @CreatedOn, NULL, NULL)


INSERT INTO OperationPermissions
(UnqGUID, WhiteLabelId, OperationName, OperationDescription, RoleId, MenuId, CreatedBy, CreatedOn, UpdatedBy, UpdatedOn, IsDeleted)
VALUES
(NEWID(), @WhiteLabelId, 'InviteUser', 'Invite User', @R1, @M2, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'EditUser', 'Edit User', @R1, @M3, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'ViewUser', 'View User', @R1, @M10, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'ViewOrder', 'View Order', @R1, @M6, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'InviteUser', 'Invite User', @R2, @M2, @CreatedBy, @CreatedOn, NULL, NULL, 1),
(NEWID(), @WhiteLabelId, 'EditUser', 'Edit User', @R2, @M3, @CreatedBy, @CreatedOn, NULL, NULL, 1),
(NEWID(), @WhiteLabelId, 'ViewUser', 'View User', @R2, @M10, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'ViewOrder', 'View Order', @R2, @M6, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'DeleteUser', 'Delete User', @R1, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'DeleteUser', 'Delete User', @R2, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 1),
(NEWID(), @WhiteLabelId, 'UpdateOrderStatus', 'Update Order Status', @R1, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'UpdateOrderStatus', 'Update Order Status', @R2, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'CreateOrder', 'Create Order',  @R3, @M5, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'ViewOrder', 'View Order',  @R3, @M6, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'CreateOrder', 'Create Order',  @R4, @M5, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'ViewOrder', 'View Order',  @R4, @M6, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'ResendUserInvitation', 'Resend User Invitation',  @R1, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'Reorder', 'Reorder',  @R3, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'Reorder', 'Reorder',  @R4, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'OrderPriceVisible', 'Order Price Visible',  @R1, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'OrderPriceVisible', 'Order Price Visible',  @R2, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'SubTotalPriceVisible', 'Subtotal price visible',  @R1, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'SubTotalPriceVisible', 'SubTotal price visible',  @R2, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'SubTotalPriceVisible', 'Sub total price visible',  @R3, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'DiscountRateVisible', 'Discount rate visible',  @R1, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'DiscountRateVisible', 'Discount rate visible',  @R2, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'DiscountPriceVisible', 'Discount price visible',  @R1, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'DiscountPriceVisible', 'Discount price visible',  @R2, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'TotalPriceVisible', 'Total price visible',  @R1, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'TotalPriceVisible', 'Total price visible',  @R2, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 0),
(NEWID(), @WhiteLabelId, 'NationalASPVisible', 'National ASP Visible',  @R1, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 1),
(NEWID(), @WhiteLabelId, 'NationalASPVisible', 'National ASP Visible',  @R2, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 1),
(NEWID(), @WhiteLabelId, 'NationalASPVisible', 'National ASP Visible',  @R3, NULL, @CreatedBy, @CreatedOn, NULL, NULL, 1);