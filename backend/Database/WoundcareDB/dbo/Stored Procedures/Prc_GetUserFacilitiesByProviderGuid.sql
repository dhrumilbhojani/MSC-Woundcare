/*
===============================================================================
 Procedure Name : Prc_GetUserFacilitiesByProviderGuid
 Description    : Returns User facilities by provider guid.
 Author         : Harini Shah
 Created On     : 19-12-2025
===============================================================================
*/
CREATE PROCEDURE [dbo].[Prc_GetUserFacilitiesByProviderGuid]
(
    @pProviderGuid UNIQUEIDENTIFIER,
    @pInviteUserGuid UNIQUEIDENTIFIER,
    @pRoleName NVARCHAR(50)
)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @vProviderUserRoleId BIGINT;
    DECLARE @vUserRoleId BIGINT;

    -- Get Provider’s Role ID
        SELECT  TOP (1) @vProviderUserRoleId = UserRoleId
        FROM Providers
        WHERE UnqGUID = @pProviderGuid
          AND IsDeleted = 0

    -- Get Invite User’s Role ID
        SELECT TOP (1) @vUserRoleId = UR.Id
        FROM UserInvitations UI
        INNER JOIN UserRoles UR ON UR.UserInviteId = UI.Id
        WHERE UI.UnqGUID = @pInviteUserGuid
          AND UI.IsInvitationAccepted = 1
          AND UI.IsActive = 1
          AND UI.IsDeleted = 0

    -- Validation
    IF (@vProviderUserRoleId IS NULL OR @vUserRoleId IS NULL)
    BEGIN
        SELECT 'UserRoleId not found' AS Message;
        RETURN;
    END;

    -- Main Query
    SELECT 
        UFM.Id,
        F.UnqGUID,
        F.Name,
        F.Address,
        F.FacilityPhoneNo as PhoneNumber,
		F.FacilityContactEmail,
		F.FacilityContactName
    FROM UserFacilityMappings UFM
    INNER JOIN Facilities F 
        ON F.Id = UFM.FacilityId 
       AND F.IsDeleted = 0
    WHERE UFM.IsDeleted = 0
      AND UFM.UserRoleId = @vProviderUserRoleId
      AND (
            -- If Office Manager → Restrict to Invite User's facilities
            (@pRoleName = 'Office Manager' AND 
                UFM.FacilityId IN (
                    SELECT FacilityId
                    FROM UserFacilityMappings
                    WHERE UserRoleId = @vUserRoleId
                      AND IsDeleted = 0
                )
            )
            OR
            -- If NOT Office Manager → return all facilities of provider role
            (@pRoleName <> 'Office Manager')
          );
END;
