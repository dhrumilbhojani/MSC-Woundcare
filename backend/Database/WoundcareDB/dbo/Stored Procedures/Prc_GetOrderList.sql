
/*
===============================================================================
 Procedure Name : Prc_GetOrderList
 Description    : Returns paginated order list with role-based access control,
                  keyword search, and secure dynamic sorting.
 Author         : Harini Shah
 Created On     : 18-12-2025
===============================================================================
*/
CREATE PROCEDURE [dbo].[Prc_GetOrderList]
(
    @pPageNumber INT = 1,
    @pRowsPerPage INT = 10,
    @pOrderBy VARCHAR(MAX) = 'Id DESC',
    @pKeyWord VARCHAR(MAX) = NULL,
	@pUserInviteGUId UNIQUEIDENTIFIER,
    @pTotalCount INT OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    -- ========================================
    -- Temporary Table
    -- ========================================
	
    DROP TABLE IF EXISTS #TEMP_OrderList;
    CREATE TABLE #TEMP_OrderList
    (
        RowNumber INT,
        Id BIGINT,
        PatientName NVARCHAR(100),
        UnqGUID UNIQUEIDENTIFIER,
        Provider NVARCHAR(100),
        Product NVARCHAR(200),
        IVRStatus NVARCHAR(200),
        OrderStatus NVARCHAR(100),
        TotalVal Decimal(18,2),
        OrderDate DATETIME,
        OrderId NVARCHAR(30),
		HasOrderFormPdf Bit,
		EpisodeId UNIQUEIDENTIFIER,
		IsReorder BIT
    );

	Declare @vUserRoleName NVARCHAR(100)
	Declare @vUserWhiteLabelId BIGINT
	Declare @vUserInviteId BIGINT
	Declare @vUserRoleId BIGINT
	Declare @vUserRolesId BIGINT

	SELECT @vUserRoleName = R.RoleName, @vUserWhiteLabelId = UR.WhiteLabelId, @vUserInviteId=U.Id, @vUserRoleId = UR.RoleId, @vUserRolesId = UR.Id
	FROM UserInvitations U
		Inner Join UserRoles UR ON U.Id = UR.UserInviteId
		Inner Join Roles R ON UR.RoleId = R.Id
	WHERE U.UnqGUID = @pUserInviteGUId

	-- ========================================
    -- Validate @pOrderBy
    -- ========================================

	IF @pOrderBy NOT IN (
        'Id ASC','Id DESC','patientName ASC','patientName DESC',
        'product ASC','product DESC','ivrStatus ASC','ivrStatus DESC',
        'orderStatus ASC','orderStatus DESC',
        'orderDate ASC','orderDate DESC','orderId ASC','orderId DESC',
        'provider ASC','provider DESC'
    )
    BEGIN
        SET @pOrderBy = 'Id DESC'; 
    END

	-- ========================================
    -- Calculate Order Amounts
    -- ========================================

	;WITH OrderAmounts AS
	(
		SELECT 
			OrderId,
			SUM(NetAmt) AS NetAmt,
			MAX(ProductId) AS ProductId  -- If product grouping required
		FROM OrderProductItems
		WHERE IsDeleted = 0
		GROUP BY OrderId
	)

    -- ========================================
    -- Insert Data
    -- ========================================
    INSERT INTO #TEMP_OrderList
    (
        RowNumber,
        Id,
        PatientName,
        UnqGUID,
        Provider,
        Product,
        IVRStatus,
        OrderStatus,
        TotalVal,
        OrderDate,
        OrderId,
		HasOrderFormPdf,
		EpisodeId,
		IsReorder
    )
    SELECT
        ROW_NUMBER() OVER(
            ORDER BY 
                CASE WHEN @pOrderBy = 'Id ASC' THEN O.Id END ASC,
                CASE WHEN @pOrderBy = 'Id DESC' THEN O.Id END DESC,
                CASE WHEN @pOrderBy = 'patientName ASC' THEN O.PatientFirstName END ASC,
                CASE WHEN @pOrderBy = 'patientName DESC' THEN O.PatientFirstName END DESC,
                CASE WHEN @pOrderBy = 'product ASC' THEN P.Name END ASC,
                CASE WHEN @pOrderBy = 'product DESC' THEN P.Name END DESC,
                CASE WHEN @pOrderBy = 'ivrStatus ASC' THEN O.IVRStatus END ASC,
                CASE WHEN @pOrderBy = 'ivrStatus DESC' THEN O.IVRStatus END DESC,
                CASE WHEN @pOrderBy = 'orderStatus ASC' THEN O.OrderStatus END ASC,
                CASE WHEN @pOrderBy = 'orderStatus DESC' THEN O.OrderStatus END DESC,
				CASE WHEN @pOrderBy = 'orderDate ASC' THEN O.OrderDate END ASC,
                CASE WHEN @pOrderBy = 'orderDate DESC' THEN O.OrderDate END DESC,
				CASE WHEN @pOrderBy = 'orderId ASC' THEN O.OrderId END ASC,
                CASE WHEN @pOrderBy = 'orderId DESC' THEN O.OrderId END DESC,
				CASE WHEN @pOrderBy = 'provider ASC' THEN PP.FirstName END ASC,
                CASE WHEN @pOrderBy = 'provider DESC' THEN PP.FirstName END DESC
        ) AS RowNumber,
        O.Id,
        CASE 
			WHEN @vUserRoleName = 'Admin' 
				THEN UPPER(CONCAT(LEFT(O.PatientFirstName, 2), ' ', LEFT(O.PatientLastName, 2)))
			ELSE CONCAT(O.PatientFirstName, ' ', O.PatientLastName)
		END,
        O.UnqGUID,
        CONCAT(PP.FirstName,' ',PP.LastName) AS Provider,
        P.Name,
		O.IVRStatus,
		O.OrderStatus,
		OA.NetAmt,
		O.OrderDate,
		O.OrderId,
		CASE 
			WHEN EXISTS (
				SELECT 1 
				FROM OrderMediaStorage 
				WHERE OrderId = O.Id 
				AND DocumentType = 'OrderFormPdf'
			) 
			THEN 1 
			ELSE 0 
			END AS HasOrderFormPdf,
			O.EpisodeId,
			O.IsReorder
    FROM Orders O
     INNER JOIN Providers PP
		ON PP.Id = O.ProviderId
	LEFT JOIN OrderAmounts OA ON OA.OrderId = O.Id
	LEFT JOIN Products P
		ON OA.ProductId = P.Id
    WHERE O.IsDeleted = 0
		AND O.WhiteLabelId = @vUserWhiteLabelId
		AND ((@pKeyWord IS NULL OR @pKeyWord = '')
             OR CONCAT(O.PatientFirstName,' ',O.PatientLastName) LIKE '%' + @pKeyWord + '%'
             OR P.Name LIKE '%' + @pKeyWord + '%'
			 OR O.OrderId LIKE '%' + @pKeyWord + '%'
			 OR CONCAT(PP.FirstName,' ',PP.LastName) LIKE '%' + @pKeyWord + '%')
		AND((@vUserRoleName IN ('Admin','Order Admin'))
			OR (@vUserRoleName='Healthcare Provider' 
				AND o.ProviderId IN 
					(SELECT Id from Providers where UserRoleId = @vUserRolesId))
			OR(@vUserRoleName='Office Manager' 
				AND o.FacilityId IN 
					(Select  WF.Id 
					From Facilities WF 
					INNER JOIN UserFacilityMappings WUF 
						ON WUF.FacilityId = WF.Id AND WUF.IsDeleted = 0 
					where WUF.UserRoleId = @vUserRolesId)))
		

    -- ========================================
    -- Pagination Output
    -- ========================================
    SELECT
        RowNumber,
        Id,
        PatientName,
        UnqGUID,
        Provider,
        Product,
        IVRStatus,
        OrderStatus,
        TotalVal,
        OrderDate,
        OrderId,
		HasOrderFormPdf,
		EpisodeId,
		IsReorder,
		dbo.CanReorder(UnqGUID) AS CanReorder
    FROM #TEMP_OrderList
    WHERE
        @pPageNumber != 0 AND @pRowsPerPage != 0
        AND RowNumber BETWEEN ((@pPageNumber - 1) * @pRowsPerPage) + 1 AND @pRowsPerPage * @pPageNumber
    ORDER BY RowNumber;

    -- ========================================
    -- Total Count Output
    -- ========================================
    SELECT @pTotalCount = COUNT(*) FROM #TEMP_OrderList;

    DROP TABLE IF EXISTS #TEMP_OrderList;
END;