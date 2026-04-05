import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';

export async function POST(request: Request) {
  try {
    // Check if user is authenticated
    const session = await auth();
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized - Please login' },
        { status: 401 }
      );
    }

    // Check if user is admin
    if (session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    // Connect to database
    await dbConnect();

    // Parse request body
    const body = await request.json();

    // Validate required fields
    const { name, slug, description, price, category, stock, images } = body;

    if (!name || !slug || !description || price === undefined || !category || stock === undefined || !images || images.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if slug already exists
    const existingProduct = await Product.findOne({ slug });
    if (existingProduct) {
      return NextResponse.json(
        { error: 'A product with this slug already exists' },
        { status: 400 }
      );
    }

    // Create new product
    const newProduct = new Product({
      name,
      slug,
      description,
      price: parseFloat(price),
      category,
      stock: parseInt(stock),
      images: Array.isArray(images) ? images : [images],
      badge: body.badge || null,
      averageRating: body.averageRating || 0,
      reviewCount: body.reviewCount || 0,
      finishes: body.finishes || [],
      customizable: body.customizable || false,
      tags: body.tags || [],
      ratings: [],
    });

    // Save to database
    const savedProduct = await newProduct.save();

    return NextResponse.json(
      {
        success: true,
        message: 'Product added successfully',
        product: savedProduct,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error adding product:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to add product' },
      { status: 500 }
    );
  }
}
