CREATE FUNCTION [dbo].[GetProviderName] (@Id bigint)
                RETURNS nvarchar(200)
BEGIN 
    DECLARE @providerName nvarchar(200)
    SELECT @providerName  = CONCAT(P.FirstName, ' ' , P.LastName) 
	FROM Providers P
    WHERE P.Id = @Id
    
	RETURN @providerName
END
GO