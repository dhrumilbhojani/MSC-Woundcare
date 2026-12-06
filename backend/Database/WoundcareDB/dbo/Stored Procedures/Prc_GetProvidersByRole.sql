CREATE PROCEDURE [dbo].[Prc_GetProvidersByRole]
(
    @pRoleName      VARCHAR(100),
    @pEmail         VARCHAR(200),
    @pWhiteLabelId  BIGINT
)
AS
BEGIN
    SET NOCOUNT ON;

    -----------------------------------------------------
    -- STEP 1: Fetch UserRoleId internally from database
    -----------------------------------------------------
    DECLARE @vUserRoleId INT;

    SELECT TOP 1 @vUserRoleId = UR.Id
    FROM UserRoles UR
    INNER JOIN UserInvitations UI 
        ON UI.Id = UR.UserInviteId
    INNER JOIN Roles R ON R.Id = UR.RoleId
    WHERE UI.Email = @pEmail
      AND R.RoleName = @pRoleName
      AND UI.WhiteLabelId = @pWhiteLabelId
      AND UI.IsDeleted = 0
      AND UI.IsActive = 1
      AND UI.IsInvitationAccepted = 1;

    -----------------------------------------------------
    -- If no UserRoleId found, return nothing
    -----------------------------------------------------
    IF (@vUserRoleId IS NULL)
    BEGIN
        SELECT 'UserRoleId not found' AS Message;
        RETURN;
    END

    -----------------------------------------------------
    -- CTE 1: Get Facility IDs for the fetched UserRoleId
    -----------------------------------------------------
    ;WITH CTE_Facilities AS
    (
        SELECT DISTINCT(UFM.FacilityId) FROM UserFacilityMappings As UFM  WHERE UFM.UserRoleId = @vUserRoleId
          AND UFM.IsDeleted = 0
    ),

    -----------------------------------------------------
    -- CTE 2: Providers from Office Manager relationship
    -----------------------------------------------------
    CTE_OfficeManagerProviders AS
    (
        SELECT DISTINCT PT.Id AS ProviderId
        FROM UserFacilityMappings UFS
        INNER JOIN UserRoles UR ON UR.Id = UFS.UserRoleId
        INNER JOIN UserInvitations UI 
            ON UI.Id = UR.UserInviteId
           AND UI.IsDeleted = 0
           AND UI.IsActive = 1
           AND UI.IsInvitationAccepted = 1
        INNER JOIN Providers PT 
            ON PT.UserRoleId = UR.Id
        WHERE UFS.FacilityId IN (SELECT FacilityId FROM CTE_Facilities)
          AND UFS.IsDeleted = 0
    )

    -----------------------------------------------------
    -- Final Provider Results
    -----------------------------------------------------
    SELECT 
		p.UnqGUID, 
		P.FirstName + ' ' + P.LastName AS Name,
		P.Email,
		P.PhysicianNPI,
		O.SalesRep,
		O.OrgName,
		P.PhysicanPTAN,
		O.PTAN,
		O.TaxID,
		O.NPINumber
    FROM Providers P
	INNER JOIN UserRoles UR ON UR.Id = P.UserRoleId
	INNER JOIN Organizations O ON O.Id = UR.OrganizationId
    WHERE P.WhiteLabelId = @pWhiteLabelId
      AND 
      (
        -- Healthcare Provider
        (@pRoleName = 'Healthcare Provider' AND P.Email = @pEmail)

        OR

        -- Office Manager
        (@pRoleName = 'Office Manager'
            AND P.Id IN (SELECT ProviderId FROM CTE_OfficeManagerProviders)
        )
      );

END
GO