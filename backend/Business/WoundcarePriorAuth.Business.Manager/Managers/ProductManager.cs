using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking.Internal;
using System.Net;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Common.Helpers;
using WoundcarePriorAuth.Common.Helpers.LogHelper;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.ViewModels.Product;

namespace WoundcarePriorAuth.Business.Manager.Managers
{
    public class ProductManager : IProductManager
    {
        private readonly IOrgProductMappingRepository _iOrgProductMappingRepository;
        private readonly IProductSizeMappingRepository _iProductSizeMappingRepository;
        private readonly IOrganizationRepository _iOrganizationRepository;
        private readonly IProductRepository _iProductRepository;

        public ProductManager(IOrgProductMappingRepository iOrgProductMappingRepository, IProductSizeMappingRepository iProductSizeMappingRepository, IOrganizationRepository iOrganizationRepository, IProductRepository iProductRepository)
        {
            _iOrgProductMappingRepository = iOrgProductMappingRepository;
            _iProductSizeMappingRepository = iProductSizeMappingRepository;
            _iOrganizationRepository = iOrganizationRepository;
            _iProductRepository = iProductRepository;
        }

        public async Task<APIResponse<List<ProductListByOrganisationId>>> GetProductListByOrganisationId(Guid orgId)
        {
            try
            {
                if (orgId == Guid.Empty)
                {
                    LoggingHelper.LogError(ApiErrorCodes.ProductByOrganisation.InvalidRequest, ConstantHelper.InvalidRequest, nameof(GetProductListByOrganisationId));

                    return new APIResponse<List<ProductListByOrganisationId>>(
                        HttpStatusCode.OK,
                        APIStatus.Failure,
                        null!,
                        $"{ApiErrorCodes.ProductByOrganisation.InvalidRequest} - {ConstantHelper.InvalidRequest}",
                        null!
                    );
                }

                long organisationId = await GetOrganisationId(orgId);
                if (organisationId == 0)
                {
                    LoggingHelper.LogError(ApiErrorCodes.ProductByOrganisation.OrganisationNotFound, ConstantHelper.DataNotFound, nameof(GetProductListByOrganisationId));

                    return new APIResponse<List<ProductListByOrganisationId>>(HttpStatusCode.NotFound, APIStatus.Warning, null, $"{ApiErrorCodes.ProductByOrganisation.OrganisationNotFound} - " + string.Format(ConstantHelper.DataNotFound, ConstantHelper.Organization), null!);
                }
                var productList = await _iOrgProductMappingRepository.All().Include(y => y.Product).Where(x => x.OrganizationId == organisationId && x.IsActive == true && x.IsDeleted != true).ToListAsync();

                if (productList == null || !productList.Any())
                {
                    LoggingHelper.LogError(ApiErrorCodes.ProductByOrganisation.ProductNotFound, $"{ApiErrorCodes.ProductByOrganisation.ProductNotFound} - " + string.Format(ConstantHelper.DataNotFound, ConstantHelper.Product), nameof(GetProductListByOrganisationId));
                    return new APIResponse<List<ProductListByOrganisationId>>(
                        HttpStatusCode.OK,
                        APIStatus.Failure,
                        null!,
                        $"{ApiErrorCodes.ProductByOrganisation.ProductNotFound} - " +
                        string.Format(ConstantHelper.DataNotFound, ConstantHelper.Product),
                        null!
                     );
                }

                List<ProductListByOrganisationId> obj = productList.Select(c => new ProductListByOrganisationId
                {
                    Id = c.Id,
                    Name = c.Product?.Name,
                    UnqGUID = c.UnqGUID,
                }
                ).ToList();

                return new APIResponse<List<ProductListByOrganisationId>>(HttpStatusCode.OK, APIStatus.Success, obj, null!, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.ProductByOrganisation.FetchFailed, ConstantHelper.Product_FetchFailed, nameof(GetProductListByOrganisationId), ex: ex);

                return new APIResponse<List<ProductListByOrganisationId>>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.ProductByOrganisation.FetchFailed} - {ConstantHelper.Product_FetchFailed}",
                    null!
                );
            }
        }

        public async Task<APIResponse<List<ProductListByProvider>>> GetProductListByProviderId(Guid providerUserId)
        {
            try
            {
                if (providerUserId == Guid.Empty)
                {
                    LoggingHelper.LogError(ApiErrorCodes.ProductByProvider.InvalidRequest, ConstantHelper.InvalidRequest,
                        nameof(GetProductListByProviderId));

                    return new APIResponse<List<ProductListByProvider>>(
                        HttpStatusCode.OK,
                        APIStatus.Failure,
                        null!,
                        $"{ApiErrorCodes.ProductByProvider.InvalidRequest} - {ConstantHelper.InvalidRequest}",
                        null!
                    );
                }

                var productList = await _iProductRepository.ProductListByProviderId(providerUserId);
                if (productList == null || !productList.Any())
                {
                    LoggingHelper.LogError(ApiErrorCodes.ProductByProvider.ProductNotFound, $"{ApiErrorCodes.ProductByProvider.ProductNotFound} - " +
                        string.Format(ConstantHelper.DataNotFound, ConstantHelper.Product),
                        nameof(GetProductListByProviderId));

                    return new APIResponse<List<ProductListByProvider>>(
                        HttpStatusCode.OK,
                        APIStatus.Failure,
                        null!,
                        $"{ApiErrorCodes.ProductByProvider.ProductNotFound} - " +
                        string.Format(ConstantHelper.DataNotFound, ConstantHelper.Product),
                        null!
                    );
                }
                List<ProductListByProvider> obj = new List<ProductListByProvider>();

                foreach (var product in productList)
                {
                    var productSize = await _iProductSizeMappingRepository.Find(x => x.ProductId == product.Id && x.IsActive && !x.IsDeleted).ToListAsync();
                    obj.Add(new ProductListByProvider
                    {
                        Id = product.Id,
                        UnqGUID = product.UnqGUID,
                        Name = product.Name,
                        QCode = product.QCode,
                        ProductDescription = product.ProductDescription,
                        MUELimit = product.MUELimit,
                        NationalASP = product.NationalASP,
                        ManufactureName = product.ManufactureName,
                        DiscountRate = product.DiscountRate,
                        DiscountPrice = product.DiscountPrice,
                        ProductSize = productSize
                    });
                }

                return new APIResponse<List<ProductListByProvider>>(HttpStatusCode.OK, APIStatus.Success, obj, null!, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.ProductByProvider.FetchFailed, ConstantHelper.Product_FetchFailed,
                    nameof(GetProductListByProviderId), ex: ex);

                return new APIResponse<List<ProductListByProvider>>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.ProductByProvider.FetchFailed} - {ConstantHelper.Product_FetchFailed}",
                    null!
                );
            }
        }

        #region Get Woundtype by guid
        private async Task<long> GetOrganisationId(Guid orgId)
        {
            var organisationObj = await _iOrganizationRepository.FindOneAsync(x => x.UnqGUID == orgId && x.IsActive && !x.IsDeleted);
            return organisationObj?.Id ?? 0;
        }
        #endregion
    }
}