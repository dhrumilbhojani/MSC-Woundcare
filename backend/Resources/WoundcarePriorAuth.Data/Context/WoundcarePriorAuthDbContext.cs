using Microsoft.EntityFrameworkCore;
using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Facility;
using WoundcarePriorAuth.Data.ViewModels.Order;
using WoundcarePriorAuth.Data.ViewModels.Product;
using WoundcarePriorAuth.Data.ViewModels.Provider;
using WoundcarePriorAuth.Data.ViewModels.SPModel;

namespace WoundcarePriorAuth.Data.Context
{
    public class WoundcarePriorAuthDbContext : DbContext
    {
        public WoundcarePriorAuthDbContext(DbContextOptions<WoundcarePriorAuthDbContext> options) : base(options)
        {
        }

        public DbSet<WhiteLabel> WhiteLabels { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<Country> Countries { get; set; }
        public DbSet<State> States { get; set; }
        public DbSet<Organization> Organizations { get; set; }
        public DbSet<UserRole> UserRoles { get; set; }
        public DbSet<Menu> Menus { get; set; }
        public DbSet<RoleAccessRight> RoleAccessRights { get; set; }
        public DbSet<OperationPermission> OperationPermissions { get; set; }
        public DbSet<Manufacturer> Manufacturers { get; set; }
        public DbSet<Provider> Providers { get; set; }
        public DbSet<Facility> Facilities { get; set; }
        public DbSet<UserFacilityMapping> UserFacilityMappings { get; set; }
        public DbSet<UserInvitation> UserInvitations { get; set; }
        public DbSet<WoundTypes> WoundTypes { get; set; }
        public DbSet<ICD10Codes> ICD10Codes { get; set; }
        public DbSet<ChronicUlcerCodes> ChronicUlcerCodes { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<ProductMediaStorage> ProductMediaStorages { get; set; }
        public DbSet<ProductProviderMapping> ProductProviderMappings { get; set; }
        public DbSet<ProductSizeMapping> ProductSizeMappings { get; set; }
        public DbSet<WoundTypesChronicUlcerCodeMappings> WoundTypesChronicUlcerCodeMappings { get; set; }
        public DbSet<WoundTypesICDCodeMappings> WoundTypesICDCodeMappings { get; set; } 
        public DbSet<BodyRegion> BodyRegions { get; set; }
        public DbSet<FieldValueDetail> FieldValueDetails { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderProductItem> OrderProductItems { get; set; }
        public DbSet<OrderMediaStorage> orderMediaStorage { get; set; }
        public DbSet<EmailTemplates> EmailTemplates { get; set; }
        public DbSet<TemplateTags> TemplateTags { get; set; }
        public DbSet<TemplateTagDetails> TemplateTagDetails { get; set; }
        public DbSet<OrderHistoryManagement> OrderHistoryManagements { get; set; }
        public DbSet<Patient> Patients { get; set; }

        public DbSet<ProviderListByWhitelabelId> ProviderListByWhitelabelId { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            //SP Models
            modelBuilder.Entity<UserInvitationListVM>().HasNoKey().ToView(null);
            modelBuilder.Entity<ProductListByProvider>().HasNoKey().ToView(null);
            modelBuilder.Entity<OrderListVM>().HasNoKey().ToView(null);
            modelBuilder.Entity<OrderListByInviteGuidVM>().HasNoKey().ToView(null);
            modelBuilder.Entity<JsonResultModel>().HasNoKey().ToView(null);
            modelBuilder.Entity<FacilityListByOrganisation>().HasNoKey().ToView(null);
        }
    }
}
