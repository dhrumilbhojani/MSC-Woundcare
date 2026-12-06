/*
===============================================================================
 Procedure Name : Prc_GetProductListByProvider
 Description    : Returns Product list.
 Author         : Harini Shah
 Created On     : 19-12-2025
===============================================================================
*/
CREATE PROCEDURE [dbo].[Prc_GetProductListByProvider]
(
    @pProviderId UNIQUEIDENTIFIER
)
AS
BEGIN
    SET NOCOUNT ON;
	DECLARE @vProviderId BIGINT;
	DECLARE @vOrgId BIGINT;

	SELECT @vProviderId=UserRoleId FROM Providers where UnqGUID=@pProviderId
    SELECT @vOrgId=OrganizationId FROM UserRoles where Id=@vProviderId
	IF @vOrgId IS NULL
	BEGIN
		return
	END
	-- ========================================
    -- Temporary Table
    -- ========================================
    DROP TABLE IF EXISTS #TEMP_Product
    CREATE TABLE #TEMP_Product
    (
        RowNumber INT,
        Id BIGINT,
        Name NVARCHAR(255),
        UnqGUID UNIQUEIDENTIFIER,
        QCode NVARCHAR(100),
        ProductDescription NVARCHAR(200),
        MUELimit INT,
        NationalASP FLOAT,
		ManufactureName NVARCHAR(100)
    );

    -- ========================================
    -- Insert Data
    -- ========================================
    INSERT INTO #TEMP_Product
    (
        RowNumber,
        Id,
        Name,
        UnqGUID,
        QCode,
        ProductDescription,
        MUELimit,
        NationalASP,
		ManufactureName
    )
    SELECT
        ROW_NUMBER() OVER(
            ORDER BY 
                P.Name ASC
        ) AS RowNumber,
        P.Id,
        P.Name,
        P.UnqGUID,
        P.QCode,
        P.ProductDescription,
        P.MUELimit,
        P.NationalASP,
        M.Name
    FROM OrgProductMappings OP
    INNER JOIN Products P
        ON OP.ProductId = P.Id
	LEFT JOIN Manufacturers M
		ON M.Id = P.ManufactureId
    WHERE
        OP.IsDeleted = 0
		AND OP.OrganizationId = @vOrgId

    -- ========================================
    -- Output
    -- ========================================
    SELECT
        Id,
        UnqGUID,
        Name,
        QCode,
        ProductDescription,
        MUELimit,
        NationalASP,
        ManufactureName
    FROM #TEMP_Product
    ORDER BY RowNumber;

    DROP TABLE IF EXISTS #TEMP_Product;
END;