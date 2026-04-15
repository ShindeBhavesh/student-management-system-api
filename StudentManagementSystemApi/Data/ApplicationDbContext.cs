using Microsoft.EntityFrameworkCore;
using StudentManagementSystemApi.Models;
using StudentManagementSystemApi.Validation;

namespace StudentManagementSystemApi.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Student> Students => Set<Student>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Student>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.Name)
                .IsRequired()
                .HasMaxLength(StudentValidationConstants.NameMaxLength);

            entity.Property(e => e.Email)
                .IsRequired()
                .HasMaxLength(StudentValidationConstants.EmailMaxLength);

            entity.HasIndex(e => e.Email)
                .IsUnique();

            entity.Property(e => e.Course)
                .IsRequired()
                .HasMaxLength(StudentValidationConstants.CourseMaxLength);

            entity.Property(e => e.CreatedDate)
                .IsRequired();
        });
    }
}
