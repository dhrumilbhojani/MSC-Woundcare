CREATE   PROCEDURE [dbo].[Prc_GetOrderDetailByGuid]
(
    @pOrderGuid UNIQUEIDENTIFIER,
	@pUserInviteGuid UNIQUEIDENTIFIER
)
AS
BEGIN
     SET NOCOUNT ON;
	DECLARE @vProductId BIGINT;
    DECLARE @vRolesId  BIGINT;
	DECLARE @vUserRolesId  BIGINT;
    DECLARE @vRoleName NVARCHAR(MAX);

	SELECT 
        @vRoleName = R.RoleName,
        @vRolesId = R.Id,
		@vUserRolesId = UR.Id
    FROM UserInvitations U
        INNER JOIN Roles R ON U.RoleId = R.Id
		INNER JOIN UserRoles UR ON UR.UserInviteId = U.Id
    WHERE U.UnqGUID = @pUserInviteGuid

	IF @vRoleName = 'Healthcare Provider'
	BEGIN
		DECLARE @vProviderId BIGINT;
		DECLARE @vOrderProviderId BIGINT;

		-- Get provider linked to the logged-in user
		SELECT 
			@vProviderId = P.Id
		FROM UserInvitations UI
		INNER JOIN UserRoles UR ON UR.UserInviteId = UI.Id
		INNER JOIN Providers P ON P.UserRoleId = UR.Id
		WHERE UI.UnqGUID = @pUserInviteGuid;

		-- Get provider linked to the order
		SELECT 
			@vOrderProviderId = O.ProviderId
		FROM Orders O
		WHERE O.UnqGUID = @pOrderGuid;

		-- Safety check: missing data
		IF @vProviderId IS NULL OR @vOrderProviderId IS NULL
		BEGIN
			RETURN; -- or THROW
		END

		-- Authorization check
		IF @vProviderId <> @vOrderProviderId
		BEGIN
			RETURN; -- or THROW 50002, 'Unauthorized provider access', 1;
		END
	END


	IF @vRoleName = 'Office Manager'
	BEGIN
		DECLARE @vOrderFacilityId BIGINT;

		SELECT 
			@vOrderFacilityId = O.FacilityId
		FROM Orders O
		WHERE O.UnqGUID = @pOrderGuid;

		-- If order not found
		IF @vOrderFacilityId IS NULL
		BEGIN
			RETURN; -- or THROW
		END

		-- Validate facility access
		IF NOT EXISTS (
			SELECT 1
			FROM UserFacilityMappings
			WHERE IsDeleted = 0
			  AND UserRoleId = @vUserRolesId
			  AND FacilityId = @vOrderFacilityId
		)
		BEGIN
			RETURN;
		END
	END



	SET @vProductId= (SELECT TOP 1 Op.ProductId FROM OrderProductItems OP INNER JOIN Orders O ON O.Id = OP.OrderId where O.UnqGUID = @pOrderGuid AND OP.IsDeleted = 0)
    SELECT 
		(SELECT 
			O.Id,
			CONCAT(O.PatientFirstName, ' ', O.PatientLastName) AS FullName,
			O.PatientFirstName,
			O.PatientLastName,
			O.PatientDOB,
			O.EmailComments,
			O.ShippingAddress, 
			O.ShippingCarrier,
			O.ShippingSpeed,
			O.DeliveryDate,
			O.ServiceDate,
			O.CreatedOn,
			O.OrderId,
			(
				SELECT CONCAT(UI.FirstName, ' ', UI.LastName) 
				FROM UserInvitations UI 
				WHERE UI.UnqGUID = O.CreatedBy
			) AS CreatedBy,
			O.TrackingNumber,
			O.IVRStatus,
			O.OrderStatus,
			O.ProviderNotification,
			O.EpisodeId,
			O.serviceFHIRId,
			-- Provider Detail JSON
			(
				SELECT 
					P.Id,
					P.UnqGUID,
					CONCAT(P.FirstName, ' ', P.LastName) AS ProviderName, 
					P.Email,
					P.PhysicianNPI,
					p.Title As providerTitle,
					OG.SalesRep
				FROM Providers P 
				INNER JOIN UserRoles UR ON UR.Id = P.UserRoleId
				INNER JOIN Organizations OG ON OG.Id = UR.OrganizationId
				WHERE P.Id = O.ProviderId
				FOR JSON PATH
			) AS ProviderDetail,

			-- Facility Detail JSON
			(
				SELECT 
					F.Id,
					F.UnqGUID,
					F.Name AS FacilityName, 
					F.FacilityPhoneNo AS FacilityPhoneNo,
					F.Address, 
					F.FacilityContactName AS FacilityContactName,
					F.FacilityContactPhoneNo AS FacilityContactPhoneNo,
					F.FacilityContactEmail AS FacilityContactEmail
				FROM Facilities F
				WHERE F.Id = O.FacilityId
				FOR JSON PATH
			) AS FacilityDetail,

			-- Order Images JSON
			(
				SELECT
					OM.UnqGUID, 
					OM.Id, 
					(Select CONCAT(UIM.FirstName, ' ', UIM.LastName) from UserInvitations UIM where UnqGUID = OM.CreatedBy) AS CreatedBy,
					OM.CreatedOn,
					OM.DocumentName,
					OM.DocumentType,
					OM.DocumentURL AS DocumentPath,
				(SELECT RoleName 
                 FROM Roles 
                 WHERE Id = (SELECT RoleId 
                     FROM UserInvitations UIM 
                     WHERE UIM.UnqGUID = OM.CreatedBy and UIM.IsDeleted = 0)) AS RoleName
				FROM OrderMediaStorage OM
				WHERE OM.OrderId = O.Id 
				  AND OM.IsDeleted = 0
				FOR JSON PATH
			) AS OrderImages,

			(SELECT 
				P.UnqGUID,
				P.Name,
				P.QCode,
				P.Id,
				M.Name AS ManufacturerName,
				O.SalesRep,
				P.ProductDescription,
				(SELECT PS.UnqGUID, PS.DiscSize, PS.Length, PS.MMValue,PS.Width, PS.SizeUnit, PS.Id  FROM ProductSizeMappings PS where PS.ProductId = @vProductId AND PS.IsDeleted = 0 FOR JSON PATH) AS SelectedOrderProductSizeDetails
			 FROM Products P
			 INNER JOIN Manufacturers M ON M.Id = P.ManufactureId
			 INNER JOIN Organizations O ON O.Id = P.OrganizationId
			 WHERE P.IsDeleted = 0
			 AND P.Id = @vProductId
			 FOR JSON PATH
			) AS SelectedProductDetails,

			-- Product Details JSON
			(
				SELECT
					OP.UnqGUID,
					P.Name As ProductName,
					P.MUELimit,
					P.QCode,
					M.Name AS ManufacturerName,
					PSM.ProductId,
					OP.Quantity,
					P.NationalASP,
					OP.DiscountAmt,
					OP.DiscountPer,
					OP.Price,
					OP.Area,
					OP.GrossAmt,
					OP.NetAmt,
					OP.SizeDesc,
					PSM.Length,
					PSM.Width,
					PSM.MMValue,
					PSM.DiscSize,
					PSM.SizeUnit,
					PSM.UnqGUID as ProductSizeMappingUnqGUID,
					PSM.Id as ProductSizeMappingId
				FROM OrderProductItems OP
				INNER JOIN ProductSizeMappings PSM ON PSM.Id = OP.ProductSizeMappingId
				INNER JOIN Products P ON P.Id = PSM.ProductId
				INNER JOIN Manufacturers M ON M.Id = P.ManufactureId
				WHERE OP.OrderId = O.Id
				  AND OP.IsDeleted = 0
				FOR JSON PATH
			) AS ProductDetails,

			(
				Select 
					OH.UnqGUID,
					OH.HistoryStatement as Comment,
					OH.Status,
					OH.CreatedOn,
					CONCAT(UI.FirstName, ' ', UI.LastName) AS CreatedBy
				from OrderHistoryManagements OH
				LEFT JOIN UserInvitations UI ON UI.UnqGUID = OH.CreatedBy
				where OH.IsDeleted = 0
				and OH.OrderId = O.Id
				FOR JSON PATH) AS OrderHistoryDetails
		FROM Orders O
		WHERE O.UnqGUID = @pOrderGuid
		FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) AS JsonData;
END;
GO

