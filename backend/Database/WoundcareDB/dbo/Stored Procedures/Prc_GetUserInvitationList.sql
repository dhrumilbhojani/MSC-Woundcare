CREATE PROCEDURE [dbo].[Prc_GetUserInvitationList]
(
    @pPageNumber INT = 1,
    @pRowsPerPage INT = 10,
    @pOrderBy VARCHAR(MAX) = 'Id DESC',
    @pKeyWord VARCHAR(MAX) = NULL,
	@pWhiteLabelGuid UNIQUEIDENTIFIER,
    @pTotalCount INT OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    -- ========================================
    -- Temporary Table
    -- ========================================
    DROP TABLE IF EXISTS #TEMP_UserInvitationList;
    CREATE TABLE #TEMP_UserInvitationList
    (
        RowNumber INT,
        Id BIGINT,
        Email NVARCHAR(255),
        UnqGUID UNIQUEIDENTIFIER,
        RoleName NVARCHAR(100),
        OrgName NVARCHAR(200),
        FullName NVARCHAR(200),
        Phone NVARCHAR(20),
        Status NVARCHAR(50),
        FacilityCount INT,
        OnBoardingDate DATETIME,
        FacilityName NVARCHAR(MAX)
    );

    -- ========================================
    -- Insert Data
    -- ========================================
    ;WITH FacilityCounts AS (
        SELECT 
            UF.UserRoleId,
            COUNT(UF.Id) AS FacilityCount,
            STRING_AGG(F.Name, ', ') AS FacilityName
        FROM UserFacilityMappings UF
        Inner JOIN Facilities F  ON F.Id = UF.FacilityId AND F.IsDeleted = 0
		WHERE UF.IsDeleted = 0
        GROUP BY UF.UserRoleId
    )
    INSERT INTO #TEMP_UserInvitationList
    (
        RowNumber,
        Id,
        Email,
        UnqGUID,
        RoleName,
        OrgName,
        FullName,
        Phone,
        Status,
        FacilityCount,
        OnBoardingDate,
        FacilityName
    )
    SELECT
        ROW_NUMBER() OVER(
            ORDER BY 
                CASE WHEN @pOrderBy = 'Id ASC' THEN UI.Id END ASC,
                CASE WHEN @pOrderBy = 'Id DESC' THEN UI.Id END DESC,
                CASE WHEN @pOrderBy = 'FullName ASC' THEN UI.FirstName END ASC,
                CASE WHEN @pOrderBy = 'FullName DESC' THEN UI.FirstName END DESC,
                CASE WHEN @pOrderBy = 'RoleName ASC' THEN R.RoleName END ASC,
                CASE WHEN @pOrderBy = 'RoleName DESC' THEN R.RoleName END DESC,
                CASE WHEN @pOrderBy = 'OrgName ASC' THEN O.OrgName END ASC,
                CASE WHEN @pOrderBy = 'OrgName DESC' THEN O.OrgName END DESC,
                CASE WHEN @pOrderBy = 'Email ASC' THEN UI.Email END ASC,
                CASE WHEN @pOrderBy = 'Email DESC' THEN UI.Email END DESC,
                CASE WHEN @pOrderBy = 'Status ASC' THEN 
					CASE
						WHEN UI.IsInvitationAccepted = 0 THEN 'Invited'
						WHEN UI.IsActive = 1 THEN 'Active'
						ELSE 'Inactive'
					END
				END ASC,
				CASE WHEN @pOrderBy = 'Status DESC' THEN 
					CASE
						WHEN UI.IsInvitationAccepted = 0 THEN 'Invited'
						WHEN UI.IsActive = 1 THEN 'Active'
						ELSE 'Inactive'
					END
				END DESC,
				CASE WHEN @pOrderBy = 'facilityCount ASC' THEN FC.FacilityCount END ASC,
                CASE WHEN @pOrderBy = 'facilityCount DESC' THEN FC.FacilityCount END DESC,
				CASE WHEN @pOrderBy = 'phone ASC' THEN UI.Phone END ASC,
                CASE WHEN @pOrderBy = 'phone DESC' THEN UI.Phone END DESC
        ) AS RowNumber,
        UI.Id,
        UI.Email,
        UI.UnqGUID,
        R.RoleName,
        O.OrgName,
        (UI.FirstName + ' ' + UI.LastName) AS FullName,
        UI.Phone,
        CASE
            WHEN UI.IsInvitationAccepted = 0 THEN 'Invited'
            WHEN UI.IsActive = 1 THEN 'Active'
            ELSE 'Inactive'
        END AS Status,
        ISNULL(FC.FacilityCount, 0) AS FacilityCount,
        UI.OnBoardingDate,
        FC.FacilityName
    FROM UserInvitations UI
    INNER JOIN UserRoles UR
        ON UR.UserInviteId = UI.Id
		AND UR.IsDeleted = 0
    LEFT JOIN FacilityCounts FC
        ON FC.UserRoleId = UR.Id
    LEFT JOIN Organizations O
        ON O.Id = UI.OrganizationId AND O.IsDeleted = 0
    INNER JOIN Roles R 
        ON R.Id = UI.RoleId AND R.IsDeleted = 0
    INNER JOIN WhiteLabels W
        ON W.Id = UI.WhiteLabelId AND W.IsDeleted = 0
    WHERE
        UI.IsDeleted = 0
		AND W.UnqGUID = @pWhiteLabelGuid
        AND ((@pKeyWord IS NULL OR @pKeyWord = '')
             OR UI.Email LIKE '%' + @pKeyWord + '%'
             OR R.RoleName LIKE '%' + @pKeyWord + '%'
             OR O.OrgName LIKE '%' + @pKeyWord + '%'
             OR UI.FirstName + ' ' + UI.LastName LIKE '%' + @pKeyWord + '%'
             OR UI.Phone LIKE '%' + @pKeyWord + '%');

    -- ========================================
    -- Pagination Output
    -- ========================================
    SELECT
        Email,
        UnqGUID,
        RoleName,
        OrgName,
        FullName,
        Phone,
        Status,
        FacilityCount,
        OnBoardingDate,
        FacilityName
    FROM #TEMP_UserInvitationList
    WHERE
        @pPageNumber != 0 AND @pRowsPerPage != 0
        AND RowNumber BETWEEN ((@pPageNumber - 1) * @pRowsPerPage) + 1 AND @pRowsPerPage * @pPageNumber
    ORDER BY RowNumber;

    -- ========================================
    -- Total Count Output
    -- ========================================
    SELECT @pTotalCount = COUNT(*) FROM #TEMP_UserInvitationList;

    DROP TABLE IF EXISTS #TEMP_UserInvitationList;
END;