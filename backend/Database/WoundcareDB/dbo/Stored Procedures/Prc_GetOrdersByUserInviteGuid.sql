/*
===============================================================================
 Procedure Name : Prc_GetOrderDashboardCountsByInviteGuid
 Description    : Returns paginated order Dashboard count data with role-based access control.
 Author         : Harini Shah
 Created On     : 19-12-2025
===============================================================================
*/
CREATE PROCEDURE [dbo].[Prc_GetOrderDashboardCountsByInviteGuid]
(
    @pUserInviteGuid     UNIQUEIDENTIFIER
)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @vWhitelabelId BIGINT;
    DECLARE @vUserRolesId  BIGINT;
    DECLARE @vRoleName     NVARCHAR(MAX);

    --------------------------------------------
    -- Fetch UserRole, WhiteLabelId, RoleName
    --------------------------------------------
    SELECT 
        @vRoleName = R.RoleName,
        @vWhitelabelId = UR.WhiteLabelId,
        @vUserRolesId = UR.Id
    FROM UserInvitations U
        INNER JOIN UserRoles UR ON U.Id = UR.UserInviteId
        INNER JOIN Roles R ON UR.RoleId = R.Id
    WHERE U.UnqGUID = @pUserInviteGuid

    --------------------------------------------
    -- Validate User Role
    --------------------------------------------
    IF (@vUserRolesId IS NULL)
    BEGIN
        SELECT 'UserRoleId not found or invalid UserInviteGuid/WhiteLabelGuid' AS Message;
        RETURN;
    END

    --------------------------------------------
    -- Fetch Orders Based on Role Permissions
    --------------------------------------------
    SELECT 
		TotalOrders = COUNT(1),
		PendingIVRReview = SUM(CASE WHEN O.IVRStatus IN ('Pending', 'Sent to mfg') THEN 1 ELSE 0 END),
		PendingOrderReview = SUM(CASE WHEN O.IVRStatus IN ('Verified', 'N/A') AND O.OrderStatus IN ('Pending','Submitted to mfg') THEN 1 ELSE 0 END),
		CompleteOrders = SUM(CASE WHEN O.IVRStatus IN ('Verified', 'N/A') AND O.OrderStatus IN ('Confirmed by mfg') THEN 1 ELSE 0 END),
		RejectedOrders = SUM(CASE WHEN O.IVRStatus IN ('Rejected') THEN 1 ELSE 0 END)
    FROM Orders O
    WHERE 
        O.IsDeleted = 0
        AND O.WhiteLabelId = @vWhitelabelId
        AND
        (
            -- Case: Admin or Order Admin
            (@vRoleName IN ('Admin', 'Order Admin'))

            -- Case: Healthcare Provider
            OR (
                @vRoleName = 'Healthcare Provider'
                AND O.ProviderId IN (
                        SELECT Id 
                        FROM Providers 
                        WHERE UserRoleId = @vUserRolesId
                    )
               )

            -- Case: Office Manager
            OR (
                @vRoleName = 'Office Manager'
                AND O.FacilityId IN (
                        SELECT WF.Id
                        FROM Facilities WF
                        INNER JOIN UserFacilityMappings WUF 
                            ON WUF.FacilityId = WF.Id 
                            AND WUF.IsDeleted = 0
                        WHERE WUF.UserRoleId = @vUserRolesId
                    )
               )
        );
END
GO