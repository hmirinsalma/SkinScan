using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SkinScan.API.Migrations
{
    /// <inheritdoc />
    public partial class AddValidationJsonToAnalysis : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ValidationJson",
                table: "Analyses",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ValidationJson",
                table: "Analyses");
        }
    }
}
