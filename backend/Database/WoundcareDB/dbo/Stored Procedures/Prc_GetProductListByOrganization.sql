/*
===============================================================================
 Procedure Name : Prc_GetProductListByOrganization
 Description    : Returns Product list.
 Author         : Harini Shah
 Created On     : 19-12-2025
===============================================================================
*/
CREATE PROCEDURE [dbo].[Prc_GetProductListByOrganization]
(
    @pProviderId UNIQUEIDENTIFIER
)
AS
BEGIN
    SET NOCOUNT ON;
	DECLARE @vProviderId BIGINT;
	DECLARE @vOrgId BIGINT;
	DECLARE @VWhitelabelId BIGINT;

	SELECT @vProviderId=UserRoleId FROM Providers where UnqGUID=@pProviderId
    SELECT @vOrgId=OrganizationId, @VWhitelabelId = WhiteLabelId  FROM UserRoles where Id=@vProviderId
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
        NationalASP DECIMAL(18,7),
		ManufactureName NVARCHAR(100),
        DiscountRate DECIMAL(18,7),
        DiscountPrice DECIMAL(18,7),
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
		ManufactureName,
        DiscountRate,
        DiscountPrice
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
        M.Name As ManufactureName,
		OP.DiscountRate,
        OP.Price
    FROM OrgProductMappings OP
    INNER JOIN Products P
        ON OP.ProductId = P.Id
	LEFT JOIN Manufacturers  M
		ON M.Id = P.ManufactureId
    WHERE
        OP.IsDeleted = 0
		AND P.WhiteLabelId = @VWhitelabelId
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
        ManufactureName,
        DiscountRate,
        DiscountPrice
    FROM #TEMP_Product
    ORDER BY RowNumber;

    DROP TABLE IF EXISTS #TEMP_Product;
END;