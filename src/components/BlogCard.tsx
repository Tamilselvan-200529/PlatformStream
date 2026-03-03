'use client';

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import Link from 'next/link';
import { MessageSquare, Heart, Clock, ArrowRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Button } from './ui/button';

export function BlogCard({ blog, author, likeCount, commentCount }: any) {
  return (
    <Card className="group overflow-hidden border-none shadow-md transition-all hover:shadow-xl hover:-translate-y-1 bg-white">
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between">
          <Badge variant="secondary" className="bg-accent/10 text-accent-foreground font-medium">
            Published
          </Badge>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {formatDistanceToNow(new Date(blog.createdAt))} ago
          </span>
        </div>
        <Link href={`/blogs/${blog.slug}`}>
          <CardTitle className="text-xl font-bold leading-tight group-hover:text-primary transition-colors line-clamp-2">
            {blog.title}
          </CardTitle>
        </Link>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
          {blog.summary || blog.content.substring(0, 150) + '...'}
        </p>
      </CardContent>
      <CardFooter className="flex items-center justify-between pt-4 border-t border-slate-50">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
            {author.name.charAt(0)}
          </div>
          <div>
            <p className="text-xs font-semibold">{author.name}</p>
            <div className="flex items-center gap-4 mt-1">
              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <Heart className="h-3 w-3 fill-destructive text-destructive" />
                {likeCount}
              </span>
              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <MessageSquare className="h-3 w-3" />
                {commentCount}
              </span>
            </div>
          </div>
        </div>
        <Link href={`/blogs/${blog.slug}`}>
          <Button variant="ghost" size="sm" className="group/btn text-xs gap-1">
            Read More
            <ArrowRight className="h-3 w-3 transition-transform group-hover/btn:translate-x-1" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}