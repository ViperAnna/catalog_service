package ru.klimovich.user_service.dto.responce;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class WishlistShortResponse {
    Long id;
    String name;
    int productCount;
    // id товаров, сохраненных в вишлисте (те же, что считает productCount); каталог не вызывается.
    List<String> productIds;
    LocalDateTime createdAt;
    LocalDateTime updatedAt;

}
