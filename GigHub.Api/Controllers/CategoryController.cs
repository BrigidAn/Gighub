using GigHub.Api.Data;
using GigHub.Api.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GigHub.Api.Controllers

{
    public record CategoryResponse(int Id, string Name);

    [Route("api/categories")]
    [ApiController]
    public class CategoryController(AppDbContext db) : ControllerBase
    {
        [HttpGet]
        public async Task<ActionResult<List<CategoryResponse>>> GetAll()
        {
           var categories = await db.Categories
                .OrderBy(c => c.Name)
                .Select(c => new CategoryResponse(c.Id, c.Name))
                .ToListAsync();

            return Ok(categories);
        }
    }
}
